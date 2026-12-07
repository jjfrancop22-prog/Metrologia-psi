import {certificate,digest} from './lib/field-certificate.mjs';
import {createSign,createVerify,createHash,randomUUID} from 'node:crypto';
import {verifyTrace} from '../../src/services/serviceTrace.js';
import {sameKit} from './lib/field-kit.mjs';
import {diagnostic} from './lib/field-policy.mjs';
const displayCache=new Map();
const enc=x=>Buffer.from(JSON.stringify(x)).toString('base64url');
const decode=v=>v.stringValue??v.booleanValue??(v.integerValue!==undefined?Number(v.integerValue):undefined)??v.doubleValue??v.timestampValue??(v.mapValue?unpack(v.mapValue.fields):undefined)??(v.arrayValue?(v.arrayValue.values||[]).map(decode):undefined)??null;
const unpack=(f={})=>Object.fromEntries(Object.entries(f).map(([k,v])=>[k,decode(v)]));
const val=x=>typeof x==='string'?{stringValue:x}:typeof x==='boolean'?{booleanValue:x}:Array.isArray(x)?{arrayValue:{values:x.map(val)}}:typeof x==='number'?{doubleValue:x}:x===null?{nullValue:null}:{mapValue:{fields:Object.fromEntries(Object.entries(x).map(([k,v])=>[k,val(v)]))}};
async function json(url,opts){const r=await fetch(url,{...opts,signal:AbortSignal.timeout(15000)});if(!r.ok){const detail=await r.json().catch(()=>({}));const err=Error('Servicio no disponible');err.remoteStatus=detail.error?.status||String(r.status);throw err;}return r.json();}
export async function handler(event){const reply=(statusCode,data)=>({statusCode,headers:{'Content-Type':'application/json','Cache-Control':'no-store'},body:JSON.stringify(data)});try{
 if(event.httpMethod!=='POST'||process.env.METROLOGY_IDENTITY_SESSION!=='true')return reply(403,{error:'Acceso no habilitado'});
 const project=process.env.VITE_FIREBASE_PROJECT_ID,key=JSON.parse(process.env.METROLOGY_SERVICE_ACCOUNT_JSON||'null'),now=Math.floor(Date.now()/1000);
 if(!project||key?.project_id!==project)throw Error();
 const token=(event.headers.authorization||event.headers.Authorization||'').replace(/^Bearer /,'');const [h,p,s]=token.split('.');const header=JSON.parse(Buffer.from(h,'base64url')),claims=JSON.parse(Buffer.from(p,'base64url'));
 const certs=await json('https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com');
 if(header.alg!=='RS256'||!certs[header.kid]||!createVerify('RSA-SHA256').update(h+'.'+p).verify(certs[header.kid],s,'base64url')||claims.aud!==project||claims.iss!==`https://securetoken.google.com/${project}`||claims.exp<=now||claims.iat>now)return reply(401,{error:'Sesión inválida'});
 const requested=JSON.parse(event.body||'{}').action;
 const archiveAction=['archivePdf','verifyDocument'].includes(requested);
 const logAction=['fieldCertificate','fieldArchive','fieldArchiveRead'].includes(requested);
 const quality=claims.email_verified===true&&['jjfrancop22@hotmail.com','jfrancop22@hotmail.com'].includes(claims.email)&&claims.firebase?.sign_in_provider!=='custom'&&!String(claims.sub).startsWith('sgc-qr-');
 const institutional=claims.firebase?.sign_in_provider!=='custom'&&!String(claims.sub).startsWith('sgc-qr-');
 if(archiveAction?!quality:logAction&&institutional?false:!(claims.psiQr===true&&/^sgc-qr-[a-f0-9]{64}$/.test(claims.sub)&&Number.isInteger(claims.psiUntil)&&claims.psiUntil>now))return reply(403,{error:'Acceso denegado'});
 const assertion=enc({alg:'RS256',typ:'JWT'})+'.'+enc({iss:key.client_email,scope:'https://www.googleapis.com/auth/datastore',aud:'https://oauth2.googleapis.com/token',iat:now,exp:now+300});
 const access=await json('https://oauth2.googleapis.com/token',{method:'POST',body:new URLSearchParams({grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',assertion:assertion+'.'+createSign('RSA-SHA256').update(assertion).sign(key.private_key,'base64url')})});
 const base=`https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents`,headers={Authorization:'Bearer '+access.access_token,'Content-Type':'application/json'};
 async function list(c){let rows=[],page='';do{const d=await json(`${base}/${c}?pageSize=300&pageToken=${encodeURIComponent(page)}`,{headers});rows.push(...(d.documents||[]));page=d.nextPageToken;}while(page);return rows;}
 const body=JSON.parse(event.body||'{}');
 const action=body.action; if(action && !['checkout','return','serviceCheckout','serviceReturn','serviceList','archivePdf','verifyDocument','fieldCertificate','fieldArchive','fieldArchiveRead'].includes(action))return reply(400,{error:'Acción inválida'});
 if(body.equipmentId&&!action)return reply(400,{error:'Permisos previos deshabilitados'});
 const tx=action&&!['serviceList','verifyDocument','fieldCertificate','fieldArchiveRead'].includes(action)?(await json(base+':beginTransaction',{method:'POST',headers,body:JSON.stringify({options:{readWrite:{}}})})).transaction:null;
 const post=(suffix,data)=>json(base+suffix,{method:'POST',headers,body:JSON.stringify(data)});
 const root=`projects/${project}/databases/(default)/documents/`;
 const path=(c,id)=>root+c+'/'+id;
 const fields=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,val(v)]));
 const read=async(c,id)=>{const r=await post(':batchGet',{documents:[path(c,id)],...(tx?{transaction:tx}:{})});return r[0]?.found;};
 const commit=async writes=>{if(Date.now()>=(archiveAction||logAction&&institutional?claims.exp:claims.psiUntil)*1000)throw Error('Sesión vencida');return post(':commit',{transaction:tx,writes});};
 const stamp=()=>{const n=new Date(),parts=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Guayaquil',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(n);return {at:n.toISOString(),date:['year','month','day'].map(k=>parts.find(x=>x.type===k).value).join('-'),time:n.toLocaleTimeString('es-EC',{timeZone:'America/Guayaquil',hour12:false})};};
 const fei=(action,id,data,at)=>{const payload={schema:'PSI-FEI-MOV-1',action,id,uid:claims.sub,name:claims.psiName,position:claims.psiPosition,at,data};const serialized=JSON.stringify(payload);return {schema:payload.schema,uid:claims.sub,name:claims.psiName,position:claims.psiPosition,at,serialized,hash:createHash('sha256').update(serialized).digest('hex')};};
 const safeId=x=>typeof x==='string'&&x.length>0&&x.length<=150&&!x.includes('/');
 if(logAction){
 const id=body.movementId;if(!safeId(id))return reply(400,{error:'Identificador inválido'});
 if(action==='fieldCertificate'){const m=await read('fieldMovements',id),v=unpack(m?.fields);if(!m||(!institutional&&v.createdBy!==claims.sub&&v.returnedBy!==claims.sub))return reply(404,{error:'Movimiento no disponible para esta identidad'});return reply(200,{ok:true,certificate:certificate(id,v)});}
 if(action==='fieldArchiveRead'){const m=await read('fieldLogbookArchives',id),v=unpack(m?.fields);if(!m||(!institutional&&v.owner!==claims.sub))return reply(404,{error:'Archivo no disponible para esta identidad'});const ok=digest(Buffer.from(v.pdf,'base64'))===v.hash;return reply(200,{ok,archive:{month:v.month,scope:v.scope,hash:v.hash,pdf:ok?v.pdf:null,issuedAt:v.issuedAt}});}
 if(!/^[a-f0-9-]{36}$/.test(id)||!/^\d{4}-(0[1-9]|1[0-2])$/.test(body.month)||typeof body.pdf!=='string'||body.pdf.length>800000||!/^[A-Za-z0-9+/]+={0,2}$/.test(body.pdf))return reply(400,{error:'Archivo inválido o superior al límite de 600 KB'});
 const bytes=Buffer.from(body.pdf,'base64');if(bytes.subarray(0,5).toString()!=='%PDF-')return reply(400,{error:'PDF inválido'});
 const hash=digest(bytes);await commit([{update:{name:path('fieldLogbookArchives',id),fields:fields({owner:claims.sub,month:body.month,scope:institutional?'General':'Personal',hash,pdf:body.pdf,issuedAt:new Date().toISOString()})},currentDocument:{exists:false}}]);return reply(200,{ok:true,hash});
 }
 if(archiveAction){
 const id=body.movementId;if(!safeId(id))return reply(400,{error:'Expediente inválido'});
 const m=await read('externalServiceMovements',id),v=unpack(m?.fields);
 if(!['CERRADO','BLOQUEADO'].includes(v.status))return reply(409,{error:'Expediente no cerrado'});
 for(const k of ['createdAt','returnedAt'])if(v[k]){const d=new Date(v[k]);v[k]={toDate:()=>d};}
 const result=await verifyTrace(id,v);if(!result.ok)return reply(409,{error:result.message});
 const existing=await read('servicePdfArchives',id);if(existing){const a=unpack(existing.fields);if(a.traceHash!==v.documentTrace.hash||createHash('sha256').update(Buffer.from(a.pdf,'base64')).digest('hex')!==a.pdfHash)return reply(409,{error:'Archivo inconsistente'});return reply(200,{ok:true,pdf:a.pdf,pdfHash:a.pdfHash});}
 if(action==='verifyDocument')return reply(200,{ok:true,archived:false});
 if(typeof body.pdf!=='string'||body.pdf.length>800000||!/^[A-Za-z0-9+/]+={0,2}$/.test(body.pdf))return reply(400,{error:'PDF excede límite o formato inválido'});
 const bytes=Buffer.from(body.pdf,'base64');if(bytes.subarray(0,5).toString()!=='%PDF-')return reply(400,{error:'PDF inválido'});
 const pdfHash=createHash('sha256').update(bytes).digest('hex');
 await commit([{update:{name:path('servicePdfArchives',id),fields:fields({pdf:body.pdf,pdfHash,traceHash:v.documentTrace.hash,archivedBy:claims.sub})},currentDocument:{exists:false},updateTransforms:[{fieldPath:'archivedAt',setToServerValue:'REQUEST_TIME'}]}]);return reply(200,{ok:true,pdf:body.pdf,pdfHash});
 }
 const notes=typeof body.notes==='string'?body.notes.trim():'';
 if(action&&action!=='serviceList'&&(body.confirmed!==true||notes.length>500||!claims.psiName||!claims.psiPosition))throw Error('Confirmación inválida');
 if(action==='return'){
 if(!safeId(body.movementId)||!['CONFORME','CON NOVEDAD','INCOMPLETO'].includes(body.condition)||(body.condition!=='CONFORME'&&!notes))throw Error('Ingreso inválido');
 const id=body.movementId,m=await read('fieldMovements',id),v=unpack(m?.fields);if(v.createdBy!==claims.sub)return reply(403,{error:"Solo el responsable de salida puede registrar el ingreso QR"});if(v.status!=='EN_CAMPO'||!safeId(v.equipmentId))throw Error('Movimiento cerrado');
 const l=await read('equipmentMovementLocks',v.equipmentId),lock=unpack(l?.fields);if(!lock.active||lock.kind!=='FIELD'||lock.movementId!==id)throw Error('Bloqueo inconsistente');
 const t=stamp(),data={returnPerson:claims.psiName,returnPersonRole:claims.psiPosition,returnDate:t.date,returnTime:t.time,returnCondition:body.condition,returnNotes:notes};
 const update={...data,returnFei:fei('FIELD_RETURN',id,data,t.at),status:'CERRADO',returnedBy:claims.sub,closedBy:claims.sub,returnedByEmail:'',closedByEmail:''};
 await commit([{update:{name:m.name,fields:fields(update)},updateMask:{fieldPaths:Object.keys(update)},updateTransforms:['returnedAt','closedAt'].map(fieldPath=>({fieldPath,setToServerValue:'REQUEST_TIME'}))},{update:{name:l.name,fields:fields({...lock,active:false})}}]);displayCache.clear();return reply(200,{ok:true,id});
 }

 const cacheKey=project+':'+claims.sub;const cached=displayCache.get(cacheKey);if(!action&&!body.equipmentId&&!body.refresh&&cached&&cached.until>Date.now())return reply(200,{rows:cached.rows,busy:cached.busy,blocked:cached.blocked,cached:true});
 async function query(c,field,values){const filter=values.length===1?{fieldFilter:{field:{fieldPath:field},op:'EQUAL',value:val(values[0])}}:{fieldFilter:{field:{fieldPath:field},op:'IN',value:val(values)}};const result=await json(base+':runQuery',{method:'POST',headers,body:JSON.stringify({structuredQuery:{from:[{collectionId:c}],where:filter},...(tx?{transaction:tx}:{})})});return result.flatMap(x=>x.document?[x.document]:[]);}
 const serviceStates=['EN_PROVEEDOR','PENDIENTE_EVALUACION','BLOQUEADO'];
 const fieldStates=['EN_CAMPO','RETORNO_PENDIENTE'];
 const availableService=(e)=>e.code&&e.name&&e.status&&String(e.status).toUpperCase()!=='BAJA';
 const textField=(key,max,required=true)=>{const v=typeof body[key]==='string'?body[key].trim():'';if(v.length>max||(required&&!v))throw Error('Datos incompletos');return v;};
 if(action==='serviceList'){
 const [eq,locks,fm,sm,own1,own2,supplierDoc]=await Promise.all([list('equipment'),query('equipmentMovementLocks','active',[true]),query('fieldMovements','status',fieldStates),query('externalServiceMovements','status',serviceStates),query('externalServiceMovements','createdBy',[claims.sub]),query('externalServiceMovements','returnedBy',[claims.sub]),read('catalogs','suppliers')]);
 const busy=new Set([...locks.map(d=>d.name.split('/').pop()),...[...fm,...sm].map(d=>unpack(d.fields).equipmentId)]);
 const rows=eq.flatMap(d=>{const e=unpack(d.fields),id=d.name.split('/').pop();return availableService(e)&&!busy.has(id)?[{id,code:e.code,name:e.name}]:[];});
 const brief=d=>{const v=unpack(d.fields);return {id:d.name.split('/').pop(),code:v.code,name:v.name,status:v.status,provider:v.provider,service:v.service};};
 const providers=[...new Map([...(unpack(supplierDoc?.fields).items||[]),...eq.flatMap(d=>{const e=unpack(d.fields);return [e.plans?.calibration?.external?.provider,e.plans?.maintenance?.external?.provider]}),...sm.map(d=>unpack(d.fields).provider)].filter(x=>typeof x==='string'&&x.trim()).map(x=>[x.trim().toLowerCase(),x.trim()])).values()].sort((a,b)=>a.localeCompare(b,'es'));
 return reply(200,{rows,providers,returns:sm.filter(d=>unpack(d.fields).status==='EN_PROVEEDOR').map(brief),history:[...new Map([...own1,...own2].map(d=>[d.name,d])).values()].map(brief)});
 }
 if(action==='serviceCheckout'){
 const k=body.equipmentId;if(!safeId(k))throw Error('Equipo inválido');
 const provider=textField('provider',160),reason=textField('reason',500),service=textField('service',80),condition=textField('condition',40),expected=textField('expected',10,false);
 if(!['Calibración','Mantenimiento preventivo','Mantenimiento correctivo','Reparación','Diagnóstico'].includes(service)||!['CONFORME','NO CONFORME'].includes(condition)||expected&&!/^\d{4}-\d{2}-\d{2}$/.test(expected))throw Error('Datos inválidos');
 const e=unpack((await read('equipment',k))?.fields),l=unpack((await read('equipmentMovementLocks',k))?.fields);
 const fm=await query('fieldMovements','equipmentId',[k]),sm=await query('externalServiceMovements','equipmentId',[k]);
 if(!availableService(e)||l.active||fm.some(d=>fieldStates.includes(unpack(d.fields).status))||sm.some(d=>serviceStates.includes(unpack(d.fields).status)))throw Error('Equipo ocupado');
 const id=randomUUID(),t=stamp(),data={equipmentId:k,code:e.code,name:e.name,provider,reason,service,condition,expected,notes,createdPerson:claims.psiName,createdPersonRole:claims.psiPosition};
 await commit([{update:{name:path('externalServiceMovements',id),fields:fields({...data,status:'EN_PROVEEDOR',createdBy:claims.sub,createdByEmail:'',source:'SERVICE_QR',checkoutFei:fei('SERVICE_CHECKOUT',id,data,t.at)})},currentDocument:{exists:false},updateTransforms:[{fieldPath:'createdAt',setToServerValue:'REQUEST_TIME'}]},{update:{name:path('equipmentMovementLocks',k),fields:fields({active:true,kind:'SERVICE',movementId:id})}}]);displayCache.clear();return reply(200,{ok:true,id});
 }
 if(action==='serviceReturn'){
 const id=body.movementId;if(!safeId(id))throw Error('Movimiento inválido');const m=await read('externalServiceMovements',id),v=unpack(m?.fields);
 if(v.status!=='EN_PROVEEDOR'||!safeId(v.equipmentId))throw Error('Movimiento cerrado');const l=unpack((await read('equipmentMovementLocks',v.equipmentId))?.fields);
 if(!l.active||l.kind!=='SERVICE'||l.movementId!==id)throw Error('Bloqueo inconsistente');
 const returnCondition=textField('returnCondition',40),documentation=textField('documentation',40);if(!['CONFORME','NO CONFORME','PENDIENTE COMPROBACIÓN'].includes(returnCondition)||!['RECIBIDA','PENDIENTE','NO APLICA'].includes(documentation))throw Error('Datos inválidos');
 const t=stamp(),data={returnCondition,documentation,returnNotes:notes,returnedPerson:claims.psiName,returnedPersonRole:claims.psiPosition};const update={...data,status:'PENDIENTE_EVALUACION',returnedBy:claims.sub,returnedByEmail:'',returnFei:fei('SERVICE_RETURN',id,data,t.at)};
 await commit([{update:{name:m.name,fields:fields(update)},updateMask:{fieldPaths:Object.keys(update)},updateTransforms:[{fieldPath:'returnedAt',setToServerValue:'REQUEST_TIME'}]}]);displayCache.clear();return reply(200,{ok:true,id});
 }
 const [eq,cfg,locks,moves,services,docs]=action==='checkout'?await (async()=>{if(!safeId(body.equipmentId))throw Error('Equipo inválido');const k=body.equipmentId;const e=await read('equipment',k),c=await read('fieldEquipmentConfigs',k),l=await read('equipmentMovementLocks',k);return [[e].filter(Boolean),[c].filter(Boolean),[l].filter(Boolean),await query('fieldMovements','equipmentId',[k]),await query('externalServiceMovements','equipmentId',[k]),await query('equipmentDocuments','equipmentId',[k])];})():await Promise.all([list('equipment'),list('fieldEquipmentConfigs'),query('equipmentMovementLocks','active',[true]),query('fieldMovements','status',['EN_CAMPO','RETORNO_PENDIENTE']),query('externalServiceMovements','status',['EN_PROVEEDOR','PENDIENTE_EVALUACION','BLOQUEADO']),query('equipmentDocuments', 'status',['VIGENTE'])]);
 const byEquipment=new Map();for(const d of docs){const v=unpack(d.fields);const a=byEquipment.get(v.equipmentId)||[];a.push({...v,id:d.name.split('/').pop()});byEquipment.set(v.equipmentId,a);}
 const id=d=>d.name.split('/').pop(), map=a=>new Map(a.map(d=>[id(d),d]));const cm=map(cfg),lm=map(locks);const busy=new Set([...moves.filter(d=>['EN_CAMPO','RETORNO_PENDIENTE'].includes(unpack(d.fields).status)),...services.filter(d=>['EN_PROVEEDOR','PENDIENTE_EVALUACION','BLOQUEADO'].includes(unpack(d.fields).status))].map(d=>unpack(d.fields).equipmentId));
 const today=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Guayaquil',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());const date=['year','month','day'].map(k=>today.find(x=>x.type===k).value).join('-');
 const rows=[],blocked=[];for(const d of eq){const k=id(d),e=unpack(d.fields),c=cm.get(k),kit=unpack(c?.fields);if(!c||!Array.isArray(kit.activities)||!kit.activities.length)continue;const item={id:k,code:e.code,name:e.name,family:e.family||e.category||'',activities:kit.activities,components:(kit.components||[]).map(x=>({...x,selected:true}))};const fm=moves.find(d=>{const v=unpack(d.fields);return v.equipmentId===k&&fieldStates.includes(v.status)});if(fm)continue;const reason=busy.has(k)?'Servicio externo o evaluación pendiente':unpack(lm.get(k)?.fields).active?'Bloqueo activo':diagnostic(e,date,byEquipment.get(k)||[]);if(reason){blocked.push({...item,reason});continue;}rows.push(item);}
 if(action==='checkout'){const r=rows.find(x=>x.id===body.equipmentId);if(!r)return reply(409,{error:blocked.find(x=>x.id===body.equipmentId)?.reason||'Equipo ocupado o no habilitado'});if(!r.activities.includes(body.activity))return reply(409,{error:'Actividad no habilitada. Actualice el inventario.'});if(!sameKit(r.components,body.components))return reply(409,{error:'Dotación modificada. Actualice el inventario.'});const t=stamp();if(t.date!==date)throw Error('Cambio de fecha');const id=randomUUID(),data={movementCode:'SAL-'+id,activity:body.activity,equipmentId:r.id,equipmentCode:r.code,equipmentName:r.name,checkoutDate:t.date,checkoutTime:t.time,technicianName:claims.psiName,technicianRole:claims.psiPosition,technicianIdentification:'AUTH:'+claims.sub,checkoutCondition:'CONFORME',checkoutNotes:notes,components:r.components};const payload={...data,status:'EN_CAMPO',source:'CONTROL_CAMPO_QR',createdBy:claims.sub,createdByEmail:'',checkoutFei:fei('FIELD_CHECKOUT',id,data,t.at)};await commit([{update:{name:path('fieldMovements',id),fields:fields(payload)},currentDocument:{exists:false},updateTransforms:[{fieldPath:'createdAt',setToServerValue:'REQUEST_TIME'}]},{update:{name:path('equipmentMovementLocks',r.id),fields:fields({active:true,kind:'FIELD',movementId:id})}}]);displayCache.clear();return reply(200,{ok:true,id});}
 const visible=rows.map(({d,c,...r})=>r);const custody=moves.filter(d=>{const v=unpack(d.fields);return v.createdBy===claims.sub||((unpack(cm.get(v.equipmentId)?.fields).activities||[]).length>0);}).map(d=>{const v=unpack(d.fields);return {id:id(d),equipmentId:v.equipmentId,code:v.equipmentCode,name:v.equipmentName,person:v.technicianName,date:v.checkoutDate,mine:v.createdBy===claims.sub&&v.status==='EN_CAMPO'};});if(displayCache.size>=100)displayCache.clear();displayCache.set(cacheKey,{rows:visible,busy:custody,blocked,until:Date.now()+15000});return reply(200,{rows:visible,busy:custody,blocked});
 }catch(err){const code=err.remoteStatus||'INTERNAL';console.error('Operación QR:',code);const docAction=/fieldCertificate|fieldArchive/.test(event.body||'');return reply(503,{error:(docAction?'No se pudo confirmar la operación documental. Código: ':'No se confirmó el movimiento. Actualice el inventario antes de reintentar. Código: ')+code});}}
