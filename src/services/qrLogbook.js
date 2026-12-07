import {collection,doc,setDoc,getDocsFromServer,query,where,serverTimestamp} from 'firebase/firestore';
import {db} from './firebase.js';
export async function fingerprint(payload){const bytes=new TextEncoder().encode(JSON.stringify(payload));return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');}
export async function recordQrNote(user,claims,scope,code,note){
 const ref=doc(collection(db,'qrSignedNotes'));const payload={id:ref.id,uid:user.uid,name:claims.psiName,position:claims.psiPosition,scope,code,note,at:new Date().toISOString()};
 const serialized=JSON.stringify(payload);const hash=await fingerprint(payload);
 await setDoc(ref,{uid:user.uid,name:claims.psiName,position:claims.psiPosition,scope,code,note,serialized,hash,createdAt:serverTimestamp()});return ref.id;
}
export async function listQrNotes(uid){const s=await getDocsFromServer(query(collection(db,'qrSignedNotes'),where('uid','==',uid)));return s.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>(b.createdAt?.seconds||0)-(a.createdAt?.seconds||0));}
