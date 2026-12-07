// FEI interna: evidencia de sesión y huella del contenido, no firma certificada.
export async function movementFei(action,id,data,user){
 if(!user?.uid)throw Error('Sesión requerida para firmar.');
 const token=await user.getIdTokenResult();
 const payload={schema:'PSI-FEI-MOV-1',action,id,uid:user.uid,name:token.claims.psiName||user.displayName||user.email||user.uid,position:token.claims.psiPosition||'',at:new Date().toISOString(),data};
 const serialized=JSON.stringify(payload);
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(serialized))),b=>b.toString(16).padStart(2,'0')).join('');
 return {schema:payload.schema,uid:payload.uid,name:payload.name,position:payload.position,at:payload.at,serialized,hash};
}
