export const types=['MRC','MR','ESTANDAR','MRI','CEPA','PATRON','OTRO'];
export const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Guayaquil'}).format(new Date());
export function materialState(r,date=today()){
 if(r.retirement)return 'DADO DE BAJA';
 if(r.draft)return 'BORRADOR';
 if(r.decision==='FUERA DE USO'||r.decision==='RESTRINGIDO')return r.decision;
 if(r.expiry&&r.expiry<date||r.openExpiry&&r.openExpiry<date)return 'VENCIDO';
 if(r.stock!==''&&Number(r.stock)===0)return 'AGOTADO';
 if(r.decision!=='AUTORIZADO'||!r.evaluation||!r.certificatePath||!r.expiry||!r.trace||!r.signedPath)return 'PENDIENTE';
 if(r.received>date||r.approvedDate>date)return 'PENDIENTE';
 const end=[r.expiry,r.openExpiry].filter(Boolean).sort()[0];return (Date.parse(end)-Date.parse(date))/86400000<=30?'POR VENCER':'AUTORIZADO';
}
export function coverage(m,materials,equipment,available,date=today()){
 if(!m.requirements?.length)return {state:'PENDIENTE',details:['Requisitos sin definir']};
 const details=m.requirements.map(r=>{let ok=false;if(r.kind==='JUSTIFICACION')ok=!!r.evidence;else if(r.kind==='EQUIPO')ok=equipment.some(e=>e.id===r.ref&&available(e));else ok=materials.some(x=>x.id===r.ref&&x.type===r.kind&&['AUTORIZADO','POR VENCER'].includes(materialState(x,date)));return {label:r.label,ok:ok&&!r.proposed};});
 return {state:details.every(x=>x.ok)?'COMPLETA':details.some(x=>x.ok)?'PARCIAL':'PENDIENTE',details};
}
export function authorizationIssues(d){
 const out=[];const add=(step,label)=>out.push({step,label});
 if(!d.expiry)add(0,'Fecha de vencimiento');
 if(!d.certificate)add(1,'Identificador CoA / producto y lote');
 if(!d.certificatePath)add(1,'PDF del certificado');
 if(!d.trace)add(1,'Trazabilidad declarada');
 if(!d.properties?.length)add(1,'Analito y valor certificado');
 for(const [i,x] of (d.properties||[]).entries()){
 const n=x.analyte||`Fila ${i+1}`;
 for(const [k,l] of [['analyte','analito'],['value','valor'],['unit','unidad']])if(x[k]==null||String(x[k]).trim()==='')add(1,n+': '+l);
 if(d.type==='MRC'&&(x.uncertainty==null||String(x.uncertainty).trim()===''||!Number.isFinite(Number(x.uncertainty))||Number(x.uncertainty)<0||!(Number(x.k)>0)))add(1,n+': incertidumbre y factor k');
 }
 if(!d.evaluation?.trim())add(2,'Evaluación de aptitud por Calidad');
 return out;
}

export const materialPrefix=t=>({MRC:'MRC',MR:'MR',ESTANDAR:'EA',MRI:'MRI',CEPA:'CEPA',PATRON:'PAT',OTRO:'OTR'})[t]||'OTR';
export const materialCode=(t,n)=>`${materialPrefix(t)}-${String(n).padStart(3,'0')}`;
export const canRecode=r=>!r.id||(!r.signedPath&&r.decision==='PENDIENTE'&&r.draft===true);
export const needsCode=(r,t)=>!r.id||(canRecode(r)&&(!(r.code||r.id).startsWith(materialPrefix(t)+'-')||!r.code&&/^MR-\d{5}$/.test(r.id)));

export const masterId=r=>r.masterId||r.id;
export const usable=(r,date=today())=>["AUTORIZADO","POR VENCER"].includes(materialState(r,date));
