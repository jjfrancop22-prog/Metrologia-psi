import {movementFei} from './movementFei.js';
import { addDoc, collection, doc, onSnapshot, orderBy, query, serverTimestamp, updateDoc, runTransaction } from 'firebase/firestore';
import { db } from './firebase.js';
import { writeAudit } from './audit.js';

export function observeFieldMovements(callback,onError=console.error){
  const q=query(collection(db,'fieldMovements'),orderBy('createdAt','desc'));
  return onSnapshot(q,s=>callback(s.docs.map(d=>({id:d.id,...d.data()}))),onError);
}
export async function createFieldMovement(data,user){
  if(!user?.uid) throw new Error('Sesión no disponible.');
  if(!data?.activity||!data?.equipmentId) throw new Error('Seleccione actividad y equipo.');
  const payload={...data,status:'EN_CAMPO',source:'CONTROL_CAMPO_QR',createdAt:serverTimestamp(),createdBy:user.uid,createdByEmail:user.email||''};
  const ref=doc(collection(db,'fieldMovements'));
  payload.checkoutFei=await movementFei('FIELD_CHECKOUT',ref.id,data,user);
  const lock=doc(db,'equipmentMovementLocks',data.equipmentId);
  await runTransaction(db,async t=>{const l=await t.get(lock);if(l.data()?.active)throw Error('Equipo con movimiento abierto.');t.set(ref,payload);t.set(lock,{active:true,kind:'FIELD',movementId:ref.id});});
  await writeAudit({actorUid:user.uid,action:'FIELD_CHECKOUT',module:'CONTROL_CAMPO_QR',entityId:ref.id,before:null,after:{equipmentId:data.equipmentId,equipmentCode:data.equipmentCode,activity:data.activity,status:'EN_CAMPO'}}).catch(console.warn);
  return ref.id;
}
export async function registerFieldReturn(id,data,user){
  if(!user?.uid||!id) throw new Error('Sesión o movimiento no disponible.');
  const returnFei=await movementFei('FIELD_RETURN',id,data,user);
  await runTransaction(db,async t=>{
    const ref=doc(db,'fieldMovements',id), snap=await t.get(ref), m=snap.data();
    if(!m||m.status!=='EN_CAMPO')throw Error('Movimiento ya retornado o no disponible.');
    const lock=doc(db,'equipmentMovementLocks',m.equipmentId), l=await t.get(lock);
    if(l.data()?.active && (l.data().movementId!==id||l.data().kind!=='FIELD'))throw Error('Existe otro movimiento activo.');
    t.update(ref,{...data,returnFei,status:'CERRADO',returnedAt:serverTimestamp(),returnedBy:user.uid,returnedByEmail:user.email||'',closedAt:serverTimestamp(),closedBy:user.uid,closedByEmail:user.email||''});
    if(l.data()?.active)t.set(lock,{active:false,kind:'FIELD',movementId:id});
  });
  await writeAudit({actorUid:user.uid,action:'FIELD_RETURN',module:'CONTROL_CAMPO_QR',entityId:id,before:{status:'EN_CAMPO'},after:{status:'CERRADO',returnCondition:data.returnCondition||''}}).catch(console.warn);
}
export async function verifyFieldReturn(id,data,user){
  if(!user?.uid||!id) throw new Error('Sesión o movimiento no disponible.');
  await runTransaction(db,async t=>{const ref=doc(db,'fieldMovements',id),s=await t.get(ref);if(s.data()?.status!=='RETORNO_PENDIENTE')throw Error('Retorno no pendiente.');const lock=doc(db,'equipmentMovementLocks',s.data().equipmentId),l=await t.get(lock);t.update(ref,{...data,status:'CERRADO',closedAt:serverTimestamp(),closedBy:user.uid,closedByEmail:user.email||''});if(l.data()?.movementId===id&&l.data()?.kind==='FIELD')t.set(lock,{active:false,kind:'FIELD',movementId:id});});
  await writeAudit({actorUid:user.uid,action:'FIELD_RETURN_VERIFIED',module:'CONTROL_CAMPO_QR',entityId:id,before:{status:'RETORNO_PENDIENTE'},after:{status:'CERRADO',supervisorCondition:data.supervisorCondition||''}}).catch(console.warn);
}
export function observeFieldConfigs(callback,onError=console.error){
  return onSnapshot(collection(db,'fieldEquipmentConfigs'),s=>callback(s.docs.map(d=>({id:d.id,...d.data()}))),onError);
}
export async function saveFieldConfig(equipmentId,data,user){
  if(!user?.uid||!equipmentId) throw new Error('Equipo no disponible.');
  const { setDoc } = await import('firebase/firestore');
  await setDoc(doc(db,'fieldEquipmentConfigs',equipmentId),{...data,equipmentId,updatedAt:serverTimestamp(),updatedBy:user.uid,updatedByEmail:user.email||''},{merge:true});
  await writeAudit({actorUid:user.uid,action:'FIELD_KIT_CONFIG',module:'CONTROL_CAMPO_QR',entityId:equipmentId,before:null,after:{activities:data.activities||[],components:data.components||[]}}).catch(console.warn);
}
