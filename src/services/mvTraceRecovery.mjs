import {mvDate} from './mvReferenceRecovery.mjs';
const num=x=>x==null||String(x).trim()===''?NaN:Number(String(x).replace(',','.'));
const norm=x=>String(x??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();
export function traceCertificate(eq,docs,date){const day=mvDate(date),c=eq?.currentControl?.calibrationExternal||{};if(!eq||!day)return;return docs.filter(d=>{const linked=c.sourceRecordId===d.id;const g=d.generatedData||{};const start=mvDate(g.date||(linked?c.lastDate:null)||d.issueDate),end=mvDate((linked?c.nextDate:null)||g.nextDate||d.expiryDate);return (d.equipmentId===eq.id||linked)&&['CALIBRACION_EXTERNA','CALIBRACION'].includes(d.category)&&['VIGENTE','HISTORICO','VENCIDO','CADUCADO'].includes(norm(d.status))&&start&&end&&start<=day&&day<=end;}).sort((a,b)=>mvDate(b.generatedData?.date||b.issueDate).localeCompare(mvDate(a.generatedData?.date||a.issueDate)))[0];}
const unitInfo=x=>{const s=norm(x).toLowerCase().replace(/[\s._-]/g,'').replace(/º/g,'°');if(['hr','rh','%hr','%rh','hr%','rh%','humedad','humedadrelativa','relativehumidity','%humedadrelativa'].includes(s))return ['%',1];return ({mg:['g',.001],kg:['g',1000],g:['g',1], '°c':['°c',1],c:['°c',1],celsius:['°c',1],temperatura:['°c',1],temperature:['°c',1],'%hr':['%',1],'%rh':['%',1],'%':['%',1],hpa:['hpa',1],mbar:['hpa',1],mb:['hpa',1],pa:['hpa',.01],kpa:['hpa',10]})[s]||[s,1];};
export function traceRows(eq,d,unit){if(!d)return [];const c=eq?.currentControl?.calibrationExternal||{},g=d.generatedData||{},analyses=[g.intervalAnalysis,d.intervalAnalysis,c.sourceRecordId===d.id?c.intervalAnalysis:null].filter(Boolean),target=unitInfo(unit)[0];return analyses.flatMap(a=>[...(a.rows||[]),...(a.evaluated||[])] .map(r=>{const [u,f]=unitInfo(r.unit||r.magnitude);const p=num(r.standardValue??r.nominal??r.reference??r.setpoint??r.point),U=num(r.uncertainty??r.expandedU??r.currentUncertainty??r.U),k=num(r.coverageFactor??r.k??a.coverageFactor??g.coverageFactor);return {unit:u,p:p*f,u:k>0?U*f/k:NaN};})).filter(r=>r.unit===target&&Number.isFinite(r.p)&&Number.isFinite(r.u)&&r.u>=0);}
// HR: the saved drift summary omits k; recover it from the same current certificate's parsed rows.
export function environmentalTraceRows(eq,d,unit){
 if(!d)return [];const c=eq?.currentControl?.calibrationExternal||{},g=d.generatedData||{};
 const analyses=[g.intervalAnalysis,d.intervalAnalysis,c.sourceRecordId===d.id?c.intervalAnalysis:null].filter(Boolean);
 const target=unitInfo(unit)[0]; const isHR=r=>{const u=unitInfo(r.unit)[0],m=norm(r.magnitude);return u===target||(!r.unit&&(target==='%'?/HUMEDAD|HUMIDITY|^HR$|^RH$/.test(m):/TEMPERATUR/.test(m)));};
 const point=r=>num(String(r.point??r.nominal??r.standardValue??r.referenceValue??r.reference??r.setpoint??'').replace(/\s*(?:%\s*(?:HR|RH)?|HR|RH|[°º]C)\s*$/i,''));
 const parsed=analyses.flatMap(a=>a.thermohygrometer?.current?.rows||[]).filter(isHR);
 const coverage=r=>num(r.coverageFactor??r.k);
 const out=[];
 for(const a of analyses)for(const r of [...(a.rows||[]),...(a.evaluated||[]),...(a.thermohygrometer?.current?.rows||[])]){
  if(!isHR(r))continue;const p=point(r),U=num(r.uncertainty??r.expandedU??r.currentUncertainty??r.U);
  let k=num(r.coverageFactor??r.k??a.coverageFactor??g.coverageFactor);
  if(!(k>0)){const ks=parsed.filter(x=>point(x)===p&&Math.abs(num(x.uncertainty)-U)<1e-10).map(coverage).filter(x=>x>0);if(ks.length&&ks.every(x=>x===ks[0]))k=ks[0];}
  if(Number.isFinite(p)&&(target!=='%'||(p>=0&&p<=100))&&U>0&&k>0)out.push({unit:target,p,u:U/k});
 }
 return [...traceRows(eq,d,unit),...out];
}
export function humidityTraceRows(eq,d){return environmentalTraceRows(eq,d,'%');}
export function humidityUncertainty(rows,reading){const hit=boundedUncertainty(rows,reading);if(!hit)return null;return {...hit,basis:hit.basis.replace(' (requiere validación del criterio por Calidad)',' · cota conservadora HR entre puntos certificados')};}
export function boundedUncertainty(rows,reading){const x=num(reading);if(!Number.isFinite(x)||!rows.length)return null;const exact=rows.filter(r=>Math.abs(r.p-x)<1e-8);if(exact.length)return {u:Math.max(...exact.map(r=>r.u)),basis:'punto '+x};const lo=rows.filter(r=>r.p<x),hi=rows.filter(r=>r.p>x);if(!lo.length||!hi.length)return null;const a=Math.max(...lo.map(r=>r.p)),b=Math.min(...hi.map(r=>r.p));return {u:Math.max(...rows.filter(r=>r.p===a||r.p===b).map(r=>r.u)),basis:'cota de puntos '+a+'–'+b+' (requiere validación del criterio por Calidad)'};}
export function massResolution(eq){const vals=(eq?.metrologicalCharacteristics||[]).map(r=>{const [u,f]=unitInfo(r.unit);return u==='g'?num(r.resolution)*f:NaN;}).filter(x=>Number.isFinite(x)&&x>0);return vals.length&&vals.every(x=>x===vals[0])?vals[0]:null;}

// Maximum standard uncertainty per independent magnitude, from the selected certificate.
export function maximumEnvironmentalUncertainty(eq,d,unit){const rows=environmentalTraceRows(eq,d,unit).filter(r=>Number.isFinite(r.u)&&r.u>0);return rows.length?{u:Math.max(...rows.map(r=>r.u)),basis:"máxima incertidumbre estándar certificada de la magnitud · aplicabilidad a validar por Calidad"}:null;}
