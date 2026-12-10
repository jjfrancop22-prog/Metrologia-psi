import {doc,getDocFromServer,writeBatch} from 'firebase/firestore';
import {db,auth} from './firebase.js';
import {getDossierBlob} from './dossier.js';
export const verificationId=()=>crypto.randomUUID().replaceAll('-','');
export const validId=id=>/^[a-f0-9]{32}$/.test(id||'');
export async function pdfHash(blob){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await blob.arrayBuffer()))).map(b=>b.toString(16).padStart(2,'0')).join('')}
export async function publishMasterPdf(d){
 if(d.category!=='FICHA_MAESTRA'||!d.signature?.signed||!d.signature.sha256)throw Error('No existe ficha firmada con huella registrada.');
 const batch=writeBatch(db);
 const meta={documentId:d.id,equipmentId:d.equipmentId,revision:d.revision,sha256:d.signature.sha256,fileName:d.fileName||`${d.equipmentCode}_FICHA_FIRMADA.pdf`,fileType:'application/pdf',storageMode:'FIRESTORE_CHUNKS'};
 batch.set(doc(db,'publicMasterPdf',d.id),meta);
 batch.set(doc(db,'publicMasterPdfCurrent',d.equipmentId),{documentId:d.id});
 await batch.commit();
}
export async function publicMasterBlob(id){
 const snap=await getDocFromServer(doc(db,'publicMasterPdf',id));
 if(!snap.exists())throw Error('Ficha firmada aún no publicada por Calidad.');
 const d=snap.data(),blob=await getDossierBlob({...d,id});
 if(await pdfHash(blob)!==d.sha256)throw Error('Integridad incorrecta. No se mostrará el archivo.');
 return {blob,name:d.fileName,revision:d.revision};
}
export async function showPublicMasterPdf(root,id,equipmentId){
 root.textContent='Consultando ficha firmada…';
 try{
 if(!id){const current=await getDocFromServer(doc(db,'publicMasterPdfCurrent',equipmentId));if(!current.exists())throw Error('Ficha firmada pendiente de publicación por Calidad.');id=current.data().documentId;}
 const {blob,name,revision}=await publicMasterBlob(id),url=URL.createObjectURL(blob);
 root.innerHTML='<p class="mv-ok">Integridad SHA-256 confirmada · revisión '+String(revision).replace(/[^0-9]/g,'')+'</p><div class="qr-actions"><a class="btn btn-primary" target="_blank" rel="noopener">Abrir PDF firmado</a><a class="btn btn-secondary">Descargar original</a></div><iframe title="Ficha original firmada" style="width:100%;height:65vh;border:1px solid #d9e4ef;border-radius:10px;margin-top:12px"></iframe><p>Si el visor móvil no muestra el PDF completo, utilice Abrir PDF firmado. La integridad no sustituye la validación criptográfica P12.</p>';
 const [open,download]=root.querySelectorAll('a');open.href=url;download.href=url;download.download=name;root.querySelector('iframe').src=url;
 window.addEventListener('pagehide',()=>URL.revokeObjectURL(url),{once:true});
 }catch(err){root.textContent=err.message;}
}
export async function publishMasterVerification(d){
 const id=d.verificationId;if(!validId(id)||!d.signature?.signed)throw Error('Revisión sin identificador de validación.');
 const batch=writeBatch(db);
 batch.set(doc(db,'publicMasterVerification',id),{documentId:d.id,equipmentId:d.equipmentId,equipmentCode:d.equipmentCode,equipmentName:d.equipmentName,revision:d.revision,documentCode:d.signature.documentCode,signedBy:d.signature.signedBy,signedAt:d.signature.signedAt,sha256:d.signature.sha256,snapshotHash:d.equipmentSnapshotHash});
 batch.set(doc(db,'publicMasterCurrent',d.equipmentId),{verificationId:id,documentId:d.id});
 await batch.commit();
 await publishMasterPdf({...d,category:"FICHA_MAESTRA"});
}
export async function renderMasterVerification(root,id){
 root.innerHTML=`<main class="master-verify"><header><img src="/psi-logo.jpeg" alt="PSI"><div><small>LAB-PSI · ELISA SMART VERIFY</small><h1>Validación documental</h1></div></header><section id="mvBody" aria-live="polite">Consultando registro institucional…</section></main>`;
 const body=root.querySelector('#mvBody');
 const message=t=>{body.textContent=t};
 if(!validId(id)){message('Identificador de validación incorrecto.');return;}
 try{
 const snap=await getDocFromServer(doc(db,'publicMasterVerification',id));
 if(!snap.exists()){message('Registro no publicado o inexistente. Solicite al laboratorio la revisión archivada.');return;}
 const d=snap.data();let state='Vigencia no confirmada';
 try{const current=await getDocFromServer(doc(db,'publicMasterCurrent',d.equipmentId));if(current.exists())state=current.data().verificationId===id?'Última revisión firmada publicada':'Revisión histórica publicada';}catch{}
 body.innerHTML='<div class="mv-status">Registro institucional localizado</div><h2>Ficha maestra de equipamiento</h2><dl></dl><p>La publicación acredita la existencia del registro institucional, no la validez criptográfica del certificado.</p><div class="mv-check"><h3>Comprobar integridad del PDF</h3><p>Seleccione el PDF original firmado. Se calcula su SHA-256 localmente, sin subir el archivo.</p><input type="file" accept="application/pdf,.pdf"><p id="mvResult" role="status"></p></div><p>Para comprobar el certificado, su cadena de confianza y revocación, abra el PDF original en un validador de firmas electrónicas. Consulte el original firmado publicado por Calidad.</p><button class="btn btn-secondary" id="mvDownload">Descargar original (acceso autorizado)</button><p id="mvDownloadStatus" role="status"></p>';
 const dl=body.querySelector('dl');for(const [k,v] of Object.entries({'Documento':d.documentCode,'Equipo':d.equipmentCode+' · '+d.equipmentName,'Revisión':d.revision,'Estado':state,'Responsable registrado':d.signedBy,'Fecha registrada':d.signedAt,'Método':'P12/PFX','SHA-256 PDF firmado':d.sha256,'SHA-256 contenido maestro':d.snapshotHash})){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=k;dd.textContent=v||'No registrado';dl.append(dt,dd)}
 const preview=document.createElement('section');body.querySelector('#mvDownload').replaceWith(preview);await showPublicMasterPdf(preview,d.documentId);
 body.querySelector('input').onchange=async e=>{const f=e.target.files[0],r=body.querySelector('#mvResult');if(!f)return;if(f.size>6*1024*1024){r.textContent='Archivo superior a 6 MB.';return;}try{const match=await pdfHash(f)===d.sha256;r.textContent=match?'Integridad confirmada: coincide con el PDF firmado registrado.':'No coincide con el PDF firmado registrado.';r.className=match?'mv-ok':'mv-bad'}catch{r.textContent='No se pudo calcular la huella.'}};
 }catch{message('No se pudo consultar Firebase. Revise la conexión o las reglas de publicación.');}
}
