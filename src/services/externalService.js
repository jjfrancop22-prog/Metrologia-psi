import {makeTrace} from './serviceTrace.js';
import {movementFei} from './movementFei.js';
import {collection,doc,getDocsFromServer,query,where,runTransaction,serverTimestamp} from 'firebase/firestore';
import {db} from './firebase.js';
export async function loadServices(){const s=await getDocsFromServer(collection(db,'externalServiceMovements'));return s.docs.map(d=>({id:d.id,...d.data()}));}
export async function sendService(e,data,user){
 if(!user?.uid||!e?.id||!data.provider.trim()||!data.reason.trim()||!data.condition)throw Error('Complete los datos de salida.');
 const old=await getDocsFromServer(query(collection(db,'fieldMovements'),where('equipmentId','==',e.id)));
 if(old.docs.some(d=>['EN_CAMPO','RETORNO_PENDIENTE'].includes(d.data().status)))throw Error('Equipo con movimiento de campo abierto.');
 const ref=doc(collection(db,'externalServiceMovements')),lock=doc(db,'equipmentMovementLocks',e.id);
 const checkoutFei=await movementFei('SERVICE_CHECKOUT',ref.id,{...data,equipmentId:e.id},user);
 await runTransaction(db,async t=>{const l=await t.get(lock),eq=await t.get(doc(db,'equipment',e.id));if(!eq.exists()||l.data()?.active)throw Error('Equipo inexistente o con movimiento abierto.');if(eq.data().status==='BAJA')throw Error('Equipo dado de baja.');t.set(ref,{...data,checkoutFei,equipmentId:e.id,code:eq.data().code||'',name:eq.data().name||'',status:'EN_PROVEEDOR',createdAt:serverTimestamp(),createdBy:user.uid,createdByEmail:user.email||''});t.set(lock,{active:true,kind:'SERVICE',movementId:ref.id});});return ref.id;
}
export async function receiveService(m,data,user){if(!user?.uid||!data.returnCondition||!data.documentation)throw Error('Complete recepción.');const returnFei=await movementFei('SERVICE_RETURN',m.id,data,user);await runTransaction(db,async t=>{const r=doc(db,'externalServiceMovements',m.id),s=await t.get(r);if(s.data()?.status!=='EN_PROVEEDOR')throw Error('Movimiento ya recibido o inexistente.');t.update(r,{...data,returnFei,status:'PENDIENTE_EVALUACION',returnedAt:serverTimestamp(),returnedBy:user.uid,returnedByEmail:user.email||''});});}

export async function closeService(m,evidence,user,decision='CERRADO'){if(!['CERRADO','BLOQUEADO'].includes(decision))throw Error('Decisión inválida');if(!user?.uid||!evidence.trim())throw Error('Indique la referencia de evaluación y decisión técnica.');const closeFei=await movementFei('SERVICE_CLOSE',m.id,{decision,evidence},user);await runTransaction(db,async t=>{const r=doc(db,'externalServiceMovements',m.id),s=await t.get(r),lock=doc(db,'equipmentMovementLocks',m.equipmentId),l=await t.get(lock);if(s.data()?.status!=='PENDIENTE_EVALUACION'||l.data()?.movementId!==m.id)throw Error('Movimiento no disponible para cierre.');const patch={status:decision,technicalEvidence:evidence,closedBy:user.uid,closedByEmail:user.email||'',closeFei};const documentTrace=await makeTrace(m.id,{...s.data(),...patch});t.update(r,{...patch,documentTrace,closedAt:serverTimestamp()});if(decision==='CERRADO')t.set(lock,{active:false,kind:'SERVICE',movementId:m.id});});}
