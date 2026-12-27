import { doc, getDoc, serverTimestamp, setDoc, runTransaction } from 'firebase/firestore';
import { db } from './firebase.js';

const clean=v=>typeof v==='string'?v.trim():(v??'');
const date=v=>{
  if(!v) return '';
  if(typeof v==='string') return v.slice(0,10);
  if(v?.toDate instanceof Function) return v.toDate().toISOString().slice(0,10);
  if(v instanceof Date) return v.toISOString().slice(0,10);
  return String(v||'').slice(0,10);
};
const meaningful=x=>!!(x&&typeof x==='object'&&[
  x.lastDate,x.nextDate,x.date,x.completedAt,x.dueDate,x.result,x.status,
  x.certificateNumber,x.sourceRecordId
].some(v=>v!==undefined&&v!==null&&String(v).trim()!==''&&String(v).toUpperCase()!=='SIN REGISTRO'));
const score=x=>{
  if(!x||typeof x!=='object') return -1;
  let n=0;
  if(x.lastDate||x.date||x.completedAt)n+=4;
  if(x.nextDate||x.dueDate)n+=4;
  if(x.result&&String(x.result).toUpperCase()!=='SIN REGISTRO')n+=3;
  if(x.status&&String(x.status).toUpperCase()!=='SIN REGISTRO')n+=2;
  if(x.certificateNumber||x.sourceRecordId)n+=1;
  return n;
};
const best=(...xs)=>xs.filter(x=>x&&typeof x==='object').sort((a,b)=>score(b)-score(a))[0]||{};
const control=(...xs)=>{
  const x=best(...xs);
  return {
    result:clean(x.result||x.status)||(meaningful(x)?'REGISTRADO':'SIN REGISTRO'),
    lastDate:date(x.lastDate||x.date||x.completedAt),
    nextDate:date(x.nextDate||x.dueDate)
  };
};

export function publicEquipmentSnapshot(id,e={}){
  const c=e.currentControl||{};
  // IMPORTANTE: no priorizar el control genérico si está vacío. Los módulos ejecutores
  // pueden guardar el estado real en Internal/External y dejar el genérico en SIN REGISTRO.
  const calibration=control(c.calibration,c.calibrationInternal,c.calibrationExternal);
  const verification=control(c.verification,c.verificationInternal,c.verificationExternal);
  const maintenance=control(c.maintenance,c.maintenanceInternal,c.maintenanceExternal);
  // publicCalibrationMethods solo existe cuando el publicador derivado ya resolvió
  // el programa metrológico. Una actualización normal de la ficha NO debe enviar []
  // porque setDoc(...,{merge:true}) borraría accidentalmente el detalle multiparámetro.
  const hasCalibrationMethods=Array.isArray(e.publicCalibrationMethods);
  const calibrationMethods=hasCalibrationMethods
    ? e.publicCalibrationMethods.map(x=>({name:clean(x.name),frequencyMonths:Number(x.frequencyMonths)||0,responsible:clean(x.responsible),profile:clean(x.profile),lastDate:date(x.lastDate),nextDate:date(x.nextDate),result:clean(x.result)||'SIN REGISTRO',status:clean(x.status)||'SIN REGISTRO'})).filter(x=>x.name)
    : null;
  return {
    equipmentId:String(id||''),
    code:clean(e.code).toUpperCase(),
    name:clean(e.name),
    status:clean(e.status)||'ACTIVO',
    brand:clean(e.technical?.brand),
    model:clean(e.technical?.model),
    calibration,verification,maintenance,
    ...((e.technical||Array.isArray(e.publicHistory))?{publicTechnical:{manufacturer:clean(e.technical?.manufacturer),brand:clean(e.technical?.brand),model:clean(e.technical?.model),serialNumber:clean(e.technical?.serialNumber),powerSupply:clean(e.technical?.powerSupply),operatingTemperature:clean(e.technical?.operatingTemperature),operatingHumidity:clean(e.technical?.operatingHumidity),methodPrinciple:clean(e.technical?.methodPrinciple),commissioningDate:date(e.technical?.commissioningDate),intendedUse:clean(e.intendedUse),useRestrictions:clean(e.useRestrictions),characteristics:(e.metrologicalCharacteristics||[]).map(x=>({magnitude:clean(x.magnitude),unit:clean(x.unit),workingRange:clean(x.workingRange),resolution:clean(x.resolution),accuracySpecification:clean(x.accuracySpecification),empCriterion:clean(x.empCriterion)}))}}:{}),
    ...(Array.isArray(e.publicHistory)?{publicHistory:e.publicHistory}:{}),
    ...(e.publicModalities?{controlModalities:e.publicModalities}:{}),
    ...(hasCalibrationMethods?{calibrationMethods}:{}),
    correction:(()=>{const cc=e.correctionControl||{},app=String(cc.applicability||'POR_EVALUAR');if(app==='NO_APLICA')return {applicability:app,label:'NO APLICA'};if(app!=='APLICA')return {applicability:app,label:'POR EVALUAR'};const calDate=calibration.lastDate||'',review=String(cc.reviewedAt||'').slice(0,10),needsReview=!!(calDate&&(!review||calDate>review));return {applicability:app,label:needsReview?'REVISAR · NUEVA CALIBRACIÓN':'APLICA · CONSULTAR VALORES',type:clean(cc.type),applicationMethod:clean(cc.applicationMethod),source:clean(cc.source),values:(cc.values||[]).map(x=>({point:clean(x.point),referenceValue:clean(x.referenceValue),correction:clean(x.correction),unit:clean(x.unit)}))};})(),
    labelInstalled:e.identificationLabel?.installed===true,
    publicSchemaVersion:9,
    updatedAt:serverTimestamp()
  };
}
export async function publishPublicEquipmentStatus(id,e={}){
  const code=clean(e.code).toUpperCase();
  if(!id||!code) return;
  const ref=doc(db,'publicEquipmentStatus',code);
  const payload=publicEquipmentSnapshot(id,e);
  const allowed=new Set(['equipmentId','code','name','status','brand','model','calibration','verification','maintenance','correction','labelInstalled','publicSchemaVersion','updatedAt','controlModalities','calibrationMethods','publicTechnical','publicHistory']);
  let legacy=[],operation='lectura';
  try{await runTransaction(db,async tx=>{
    const previous=await tx.get(ref),old=previous.exists()?previous.data():{};
    operation=previous.exists()?'actualización':'creación';
    const owner=await tx.get(doc(db,'equipment',String(id)));
    if(!owner.exists()||clean(owner.data().code).toUpperCase()!==code) throw new Error('El código ya no corresponde al inventario vigente.');
    const reassignment=!!old.equipmentId && old.equipmentId!==String(id);
    if(reassignment){
      const former=await tx.get(doc(db,'equipment',String(old.equipmentId)));
      if(former.exists() && clean(former.data().code).toUpperCase()===code) throw new Error('Conflicto real: otro equipo conserva este código en inventario.');
      // El vínculo anterior está obsoleto. No heredar historial ni controles de otro equipo.
      operation='reasignación de QR obsoleto';
      tx.set(ref,payload);
      return;
    }
    const next={...payload};
    if(Array.isArray(next.calibrationMethods)&&!next.calibrationMethods.length&&old.calibrationMethods?.length)delete next.calibrationMethods;
    legacy=Object.keys(old).filter(k=>!allowed.has(k));
    const stable=v=>Array.isArray(v)?v.map(stable):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,stable(v[k])])):v;
    if(!legacy.length&&Object.keys(next).filter(k=>k!=='updatedAt').every(k=>JSON.stringify(stable(old[k]))===JSON.stringify(stable(next[k]))))return;
    const retained=Object.fromEntries(Object.entries(old).filter(([k])=>allowed.has(k)));
    tx.set(ref,{...retained,...next});
  });}catch(err){throw Object.assign(new Error(`${err.message} | QR: ${code} | Campos antiguos: ${legacy.join(', ')||'ninguno detectado'} | Operación: ${operation}`),{code:err.code});}

}

export async function getPublicEquipmentStatus(key){
  if(!key) return null;
  const snap=await getDoc(doc(db,'publicEquipmentStatus',String(key).toUpperCase()));
  return snap.exists()?{id:snap.id,...snap.data()}:null;
}
