import {createSign,createHash} from 'node:crypto';
export async function handler(event){
 const reply=(statusCode,data)=>({statusCode,headers:{'Content-Type':'application/json','Cache-Control':'no-store'},body:JSON.stringify(data)});
 if(event.httpMethod!=='POST')return reply(405,{error:'Método no permitido'});
 if(process.env.METROLOGY_IDENTITY_SESSION!=='true')return reply(503,{error:'Acceso PIN no habilitado en Netlify (METROLOGY_IDENTITY_SESSION)'});
 try{
 const {identity,pin}=JSON.parse(event.body||'{}');
 if(typeof identity!=='string'||!/^\d{10}$/.test(identity)||typeof pin!=='string'||!/^\d{4}$/.test(pin))return reply(400,{error:'Revise las credenciales'});
 if(!process.env.SGC_IDENTITY_ORIGIN)return reply(503,{error:'Falta configurar SGC_IDENTITY_ORIGIN'});
 const origin=new URL(process.env.SGC_IDENTITY_ORIGIN); const secret=process.env.METROLOGY_IDENTITY_SECRET||'';
 if(origin.protocol!=='https:'||origin.username||origin.password||secret.length<32)return reply(503,{error:'Servicio no configurado'});
 let key;try{key=JSON.parse(process.env.METROLOGY_SERVICE_ACCOUNT_JSON||'null');}catch{return reply(503,{error:'Credencial Firebase Metrología inválida'});}
 const project=process.env.VITE_FIREBASE_PROJECT_ID;
 if(!project||key?.project_id!==project||!key.client_email||!key.private_key)return reply(503,{error:'Firebase Metrología no configurado'});
 const r=await fetch(new URL('/.netlify/functions/metrology-identity',origin),{method:'POST',redirect:'error',headers:{'Content-Type':'application/json',Authorization:'Bearer '+secret},body:JSON.stringify({identity,pin}),signal:AbortSignal.timeout(10000)});
 if(!r.ok)return reply(r.status===401?401:503,{error:r.status===401?'Credenciales no válidas o acceso bloqueado':'Servicio no disponible'});
 const d=await r.json();if(!d.ok||!d.person?.personId)return reply(503,{error:'Respuesta inválida'});
 const now=Math.floor(Date.now()/1000), uid='sgc-qr-'+createHash('sha256').update(String(d.person.personId)).digest('hex');
 const enc=x=>Buffer.from(JSON.stringify(x)).toString('base64url');
 const unsigned=enc({alg:'RS256',typ:'JWT'})+'.'+enc({iss:key.client_email,sub:key.client_email,aud:'https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit',iat:now,exp:now+300,uid,claims:{psiQr:true,psiName:String(d.person.name||'').slice(0,150),psiPosition:String(d.person.position||'').slice(0,150),psiUntil:now+900}});
 const token=unsigned+'.'+createSign('RSA-SHA256').update(unsigned).sign(key.private_key,'base64url');
 return reply(200,{ok:true,token});
 }catch{return reply(503,{error:'Servicio de identidad no disponible'});}
}
