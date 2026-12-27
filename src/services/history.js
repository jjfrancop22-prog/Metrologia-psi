import { addDoc, collection, doc, onSnapshot, orderBy, query, serverTimestamp, updateDoc, runTransaction } from 'firebase/firestore';
import { db } from './firebase.js';
import { writeAudit } from './audit.js';

export function observeOperationsHistory(callback,onError=console.error){
  const q=query(collection(db,'operationsHistory'),orderBy('createdAt','desc'));
  return onSnapshot(q,s=>callback(s.docs.map(d=>({id:d.id,...d.data()}))),onError);
}

export function observeAuditHistory(callback,onError=console.error){
  const q=query(collection(db,'auditLogs'),orderBy('createdAt','desc'));
  return onSnapshot(q,s=>callback(s.docs.map(d=>({id:d.id,...d.data()}))),onError);
}

export async function addManualOperation(data,user){
  if(!user?.uid) throw new Error('Sesión no disponible.');
  if(!data?.equipmentId) throw new Error('Seleccione un equipo.');
  if(!data?.date) throw new Error('Ingrese la fecha de la operación.');
  if(!data?.type) throw new Error('Seleccione el tipo de operación.');
  const ref=await addDoc(collection(db,'operationsHistory'),{
    equipmentId:data.equipmentId,
    equipmentCode:data.equipmentCode||'',
    equipmentName:data.equipmentName||'',
    date:data.date,
    type:data.type,
    title:data.title||'',
    responsible:data.responsible||'',
    result:data.result||'',
    notes:data.notes||'',
    source:'MANUAL_HISTORY',
    requiresFollowUp:data.requiresFollowUp===true,
    release644:data.release644||null,
    lifecycle:data.lifecycle||null, technicalReview:data.technicalReview||null,
    createdAt:serverTimestamp(),
    createdBy:user.uid,
    createdByEmail:user.email||''
  });
  return ref.id;
}


export async function updateManualOperation(eventId,data,user,previous={},correctionReason=''){
  if(!user?.uid) throw new Error('Sesión no disponible.');
  if(!eventId) throw new Error('Evento no disponible.');
  if(!data?.equipmentId||!data?.date||!data?.type) throw new Error('Complete equipo, fecha y tipo.');
  const after={
    equipmentId:data.equipmentId, equipmentCode:data.equipmentCode||'', equipmentName:data.equipmentName||'',
    date:data.date, type:data.type, title:data.title||'', responsible:data.responsible||'', result:data.result||'', notes:data.notes||'',
    source:'MANUAL_HISTORY', requiresFollowUp:data.requiresFollowUp===true, release644:data.release644||null, technicalReview:data.technicalReview||null, updatedAt:serverTimestamp(), updatedBy:user.uid, updatedByEmail:user.email||'',
    correctionReason:String(correctionReason||'Corrección de registro manual').trim(),
    lastCorrection:{previousDate:previous?.date||'',previousType:previous?.type||'',previousTitle:previous?.title||'',correctedBy:user.email||user.uid,correctedAtIso:new Date().toISOString()}
  };
  await runTransaction(db,async tx=>{const ref=doc(db,'operationsHistory',eventId);const snap=await tx.get(ref);if(!snap.exists())throw Error('Evento no disponible.');const current=snap.data();const lc=current.lifecycle||{};if(lc.stage&&data.type!==current.type)throw Error('No se puede cambiar el tipo de un expediente iniciado.');if(lc.stage&&data.equipmentId!==current.equipmentId)throw Error('No se puede cambiar el equipo de un expediente iniciado.');tx.update(ref,{...after,lifecycle:{...(data.lifecycle||{}),...lc,...Object.fromEntries(['origin','destination','mode','impact','evidence','provider','dispatchDate','expectedReturn'].filter(k=>data.lifecycle&&k in data.lifecycle).map(k=>[k,data.lifecycle[k]]))}});});
  await writeAudit({actorUid:user.uid,action:'CORRECT_MANUAL_OPERATION',module:'HISTORIAL_OPERACIONES',entityId:eventId,before:{date:previous?.date||'',type:previous?.type||'',title:previous?.title||'',result:previous?.result||'',notes:previous?.notes||''},after:{date:data.date,type:data.type,title:data.title||'',result:data.result||'',notes:data.notes||'',correctionReason:after.correctionReason}}).catch(console.warn);
}

export async function appendOperationStep(eventId, step, user, expectedStage){
 if(!user?.uid) throw Error('Sesión no disponible.');
 const ref=doc(db,'operationsHistory',eventId);
 await runTransaction(db,async tx=>{
  const snap=await tx.get(ref); if(!snap.exists()) throw Error('Expediente no disponible.');
  const d=snap.data(); if(d.source!=='MANUAL_HISTORY'||!['INCIDENCIA','INSPECCION','FUERA_SERVICIO'].includes(d.type)) throw Error('Evento no aplicable.');
  const lc=d.lifecycle||{}, stage=lc.stage||'REGISTRADO';
  if(stage!==expectedStage) throw Error('El expediente cambió. Abra nuevamente el registro.');
  const next={REGISTRADO:'EN_REVISION',EN_REVISION:'RECIBIDO',RECIBIDO:'PENDIENTE_DECISION',PENDIENTE_DECISION:'CERRADO'}[stage];
  if(!next||!step.notes?.trim()||!step.responsible?.trim()||!step.date||step.date<(lc.steps?.at(-1)?.date||d.date)|| (next==='CERRADO'&&!step.decision)) throw Error('Complete los datos y respete el orden cronológico.');
  const steps=[...(lc.steps||[]),{...step,stage:next,actor:user.email||user.uid,actorUid:user.uid,recordedAt:new Date().toISOString()}];
  tx.update(ref,{lifecycle:{...lc,schema:2,stage:next,steps},requiresFollowUp:next!=='CERRADO'||step.decision==='CONTINUAR FUERA DE SERVICIO',updatedAt:serverTimestamp(),updatedBy:user.uid});
 });
}

// ELISA: retiro y solicitud vinculados al expediente, sin liberar automáticamente.
export async function applyLifecycleDecision(id,action,reason,user){
 if(!user?.uid||!reason?.trim())throw Error('Indique responsable y fundamento.');
 const {pendingRelease}=await import('./releasePolicy.mjs');
 const {publishPublicEquipmentStatus}=await import('./publicEquipment.js');
 const ref=doc(db,'operationsHistory',id), audit=doc(collection(db,'auditLogs')), release=doc(collection(db,'operationsHistory'));
 const result=await runTransaction(db,async tx=>{
  const snap=await tx.get(ref);if(!snap.exists())throw Error('Expediente no disponible.');const m=snap.data(),lc=m.lifecycle||{};
  if(m.source!=='MANUAL_HISTORY'||lc.stage!=='CERRADO'||!(action==='return'?lc.steps?.at(-1)?.decision==='RETORNO PROPUESTO': ['CONTINUAR FUERA DE SERVICIO','NUEVA INTERVENCION PROPUESTA','BAJA PROPUESTA'].includes(lc.steps?.at(-1)?.decision)))throw Error('Decisión no aplicable.');
  const eq=doc(db,'equipment',m.equipmentId),es=await tx.get(eq);if(!es.exists())throw Error('Equipo no disponible.');const e=es.data(),date=new Date().toISOString(),record={date,reason:reason.trim(),actor:user.email||user.uid,actorUid:user.uid};
  let lifecycle,patch;
  if(action==='hold'){
   if(lc.operationalAction||e.releasePending||!['ACTIVO','RESTRINGIDO','EN MANTENIMIENTO','FUERA DE SERVICIO'].includes(e.status))throw Error('Estado cambiado o retiro ya registrado. Consulte nuevamente.');
   lifecycle={...lc,operationalAction:{...record,previousStatus:e.status,status:'FUERA DE SERVICIO'}};patch={status:'FUERA DE SERVICIO',statusReason:reason.trim()};
  }else if(action==='return'){
   if(lc.reincorporation||e.status!=='FUERA DE SERVICIO'||e.releasePending)throw Error('Reincorporación no disponible.');
   lifecycle={...lc,reincorporation:{...record,releaseId:release.id}};patch={releasePending:true,releaseEvaluation:null,releaseDraft:null,releaseOriginOperationId:id,statusReason:reason.trim()};
   tx.set(release,{...pendingRelease(e,m.equipmentId,'Reincorporación: '+reason.trim(),user,date.slice(0,10)),originOperationId:id,createdAt:serverTimestamp()});
  }else throw Error('Acción desconocida.');
  tx.update(eq,{...patch,updatedAt:serverTimestamp(),updatedBy:user.uid});tx.update(ref,{lifecycle,updatedAt:serverTimestamp(),updatedBy:user.uid});
  tx.set(audit,{actorUid:user.uid,action:action==='hold'?'STATUS_CHANGE':'RELEASE_REQUEST',module:'INVENTARIO_MAESTRO',entityId:m.equipmentId,before:{status:e.status},after:{...patch,originOperationId:id},createdAt:serverTimestamp(),source:'WEB_PWA'});
  return {lifecycle,equipmentId:m.equipmentId};
 });
 let warning='';try{const fresh=await import('firebase/firestore').then(f=>f.getDocFromServer(doc(db,'equipment',result.equipmentId)));await publishPublicEquipmentStatus(result.equipmentId,fresh.data());}catch(err){warning='Inventario guardado; sincronización QR pendiente: '+err.message;}
 return {...result,warning};
}
