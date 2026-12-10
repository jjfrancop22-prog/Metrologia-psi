import {sameCalibration} from './calibrationIntegrity.mjs';
import {collection,doc,runTransaction,serverTimestamp,Bytes,getDocFromServer} from 'firebase/firestore';
import {db} from './firebase.js';
import {pdfHash,validId} from './masterVerify.js';
export async function officializeCalibration(source,blob,meta,user){
 const bytes=new Uint8Array(await blob.arrayBuffer());if(!bytes.length||bytes.length>6*1024*1024)throw Error('PDF fuera del límite de archivo.');
 const sha256=await pdfHash(blob),target=doc(collection(db,'equipmentDocuments')),old=doc(db,'equipmentDocuments',source.id),pub=doc(db,'publicCalibrationVerification',meta.verifyId);
 const signedAt=new Date().toISOString(),signature={signed:true,method:'P12/PFX',signedBy:meta.signedBy,signedByEmail:user.email,signedAt,sha256,reason:meta.reason,sourceDocumentId:source.id};
 await runTransaction(db,async tx=>{
 const snap=await tx.get(old);if(!snap.exists()||snap.data().status!=='VIGENTE'||snap.data().elisaOfficial)throw Error('El documento fuente ya no está disponible para oficialización.');
 const d=snap.data();if(!sameCalibration(d,source))throw Error('Los datos cambiaron. Recargue y revise nuevamente.');
 let count=0;for(let off=0;off<bytes.length;off+=700*1024){tx.set(doc(collection(db,'equipmentDocumentChunks')),{documentId:target.id,index:count++,data:Bytes.fromUint8Array(bytes.slice(off,off+700*1024)),createdAt:serverTimestamp()});}
 const {url,externalUrl,...rest}=d;
 tx.set(target,{...rest,revision:meta.revision,status:'VIGENTE',sourceType:'GENERATED',storageMode:'FIRESTORE_CHUNKS',chunkCount:count,fileSize:bytes.length,fileType:'application/pdf',fileName:meta.code.replace(/[^a-zA-Z0-9_-]/g,'_')+'_ELISA_R'+meta.revision+'_P12.pdf',signature,generatedData:{...d.generatedData,signature},elisaOfficial:true,verificationId:meta.verifyId,sourceDocumentId:source.id,createdAt:serverTimestamp(),createdBy:user.uid,createdByEmail:user.email});
 tx.update(old,{status:'HISTÓRICO',supersededReason:'Revisión ELISA '+target.id+' · '+meta.reason,supersededAt:serverTimestamp(),supersededBy:user.uid});
 tx.set(pub,{documentId:target.id,sourceDocumentId:source.id,equipmentCode:d.equipmentCode,documentCode:meta.code,revision:meta.revision,issueDate:d.issueDate||d.generatedData.date,signedBy:meta.signedBy,signedAt,sha256});
 });return target.id;
}
export async function renderCalibrationVerification(root,id){
 root.innerHTML='<main class="master-verify"><header><img src="/psi-logo.jpeg" alt="PSI"><div><small>LAB-PSI · ELISA</small><h1>Validación de calibración</h1></div></header><section>Consultando registro…</section></main>';const body=root.querySelector('section');
 try{if(!validId(id))throw Error('Identificador inválido.');const snap=await getDocFromServer(doc(db,'publicCalibrationVerification',id));if(!snap.exists())throw Error('Registro no publicado.');const d=snap.data();body.innerHTML='<h2>Registro institucional localizado</h2><dl></dl><p>Compruebe la integridad del PDF firmado. El QR no certifica la vigencia metrológica ni la validez del certificado P12. Solicite el PDF al laboratorio.</p><input type="file" accept=".pdf,application/pdf"><p role="status"></p>';const dl=body.querySelector('dl');for(const [k,v] of Object.entries({'Documento':d.documentCode,'Equipo':d.equipmentCode,'Revisión':d.revision,'Fecha original':d.issueDate,'Responsable registrado':d.signedBy,'Fecha de firma registrada':d.signedAt,'SHA-256':d.sha256})){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=k;dd.textContent=v;dl.append(dt,dd);}body.querySelector('input').onchange=async e=>{const f=e.target.files[0];if(f)body.querySelector('[role=status]').textContent=await pdfHash(f)===d.sha256?'Integridad confirmada.':'El archivo no coincide.';};}catch(e){body.textContent=e.message;}
}
