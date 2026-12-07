const norm=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const validDate=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
const archived=d=>d.status==='VIGENTE'&&(d.sourceType==='LINK'?!!d.externalUrl:!!d.url||(d.storageMode==='FIRESTORE_CHUNKS'&&d.chunkCount>0));
const positive=(v,type)=>['CONFORME','APTO','SATISFACTORIO','ACEPTADO',...(type==='maintenance'?['OPERATIVO','REALIZADO']:[])].includes(String(v||'').trim().toUpperCase());
export function diagnostic(e,today,docs=[]){
 if(e.status!=='ACTIVO'||e.activeRecord===false||e.useRestrictions||!e.code||!e.name)return 'Equipo inactivo o con restricciones';
 const plans=e.plans||{},controls=e.currentControl||{};let count=0;
 for(const [base,p,required,modality] of [['calibration',plans.calibration,plans.calibration?.required,plans.calibration?.modality],['verification',plans.verification,plans.verification?.required,plans.verification?.modality],['maintenance',plans.maintenance,plans.maintenance?.preventiveRequired,plans.maintenance?.preventiveModality]]){
 if(!required)continue;const m=String(modality||'').trim().toUpperCase(),both=['AMBAS','AMBOS','BOTH','INTERNO Y EXTERNO','INTERNA Y EXTERNA'].includes(m);const sides=[...(both||['INTERNAL','INTERNA','INTERNO'].includes(m)?['Internal']:[]),...(both||['EXTERNAL','EXTERNA','EXTERNO'].includes(m)?['External']:[])];if(!sides.length)return 'Modalidad sin configurar: '+base;
 for(const side of sides){const scopes=base==='calibration'?(side==='Internal'?(p.internal?.methods||[]).map(x=>'CAL_METHOD:'+(x.id||norm(x.name))):(p.external?.points||[]).map(x=>'EXT_POINT:'+(x.id||norm(x.label||x.setpoint||'punto')))):[];
 const cat=({calibration:'CALIBRACION',verification:'VERIFICACION',maintenance:'MANTENIMIENTO'})[base],cats=[cat+(side==='Internal'?'_INTERNA':'_EXTERNA')];if(base==='maintenance')cats[0]=cat+(side==='Internal'?'_INTERNO':'_EXTERNO');if(side==='External')cats.push(cat);
 for(const scope of scopes.length?scopes:['']){count++;const conditionOnly=base==='maintenance'&&side==='External'&&Number(p.external?.frequencyMonths||0)===0;const label=cat+' '+(side==='Internal'?'interno':'externo')+' '+scope;const matches=docs.filter(d=>cats.includes(d.category)&&d.status==='VIGENTE'&&String(d.scopeKey||d.generatedData?.scopeKey||'')===scope);if(conditionOnly&&!matches.length){const c=controls.maintenanceExternal;if(c?.sourceRecordId|| (c?.result&&c.result!=='SIN REGISTRO'))return 'Mantenimiento externo por condición: evidencia pendiente';continue;}if(matches.length!==1)return 'Evidencia faltante o duplicada: '+label;const d=matches[0],g=d.generatedData||{};if(!archived(d))return 'Documento sin archivo: '+cat+' '+scope;
 const c=scope?(side==='External'?controls.calibrationExternalPoints?.[scope]:controls.calibrationInternal?.scopeKey===scope?controls.calibrationInternal:null):controls[base+side];
 if(c&&(!positive(c.result,base)||c.sourceRecordId!==d.id))return 'Resultado o vínculo documental inconsistente: '+label;
 if(!positive(g.result||g.decision,base))return 'Resultado no conforme: '+cat+' '+scope;
 let last=g.date||d.issueDate,next=g.nextDate||d.expiryDate;if(base==='maintenance'&&g.maintenanceDetails?.condition&&g.maintenanceDetails.condition!=='OPERATIVO')return 'Condición posterior no operativa: '+label;if(conditionOnly){if(!validDate(last)||last>today||(c&&c.lastDate!==last))return 'Fecha de ejecución inconsistente: '+label;continue;}
 const rects=docs.filter(r=>r.category==='RECTIFICACION_ADMINISTRATIVA'&&r.generatedData?.type==='CALIBRATION_DATE_RECTIFICATION'&&r.generatedData.originalDocumentId===d.id&&r.status==='VIGENTE').sort((a,b)=>String(b.generatedData.approvedAt||'').localeCompare(String(a.generatedData.approvedAt||'')));
 if(rects.length){const r=rects[0],v=r.generatedData;if(base!=='calibration'||side!=='Internal'||!archived(r)||!v.approvedBy||!v.approvedAt||!v.reason||String(r.scopeKey||'')!==scope||v.previousDate!==last||v.previousNextDate!==next)return 'Fechas o rectificación inconsistentes: '+label;last=v.correctedDate;next=v.correctedNextDate;}
 if(c&&(c.lastDate!==last||c.nextDate!==next))return 'Fechas o rectificación inconsistentes: '+label;
 if(!validDate(last)||!validDate(next)||last>today||next<last)return 'Fechas inválidas: '+cat+' '+scope; if(next<=today)return 'Vigencia vencida: '+cat+' '+scope;
 }} }
 return count>0||e.metrologicalControlRequired===false ? null : 'Controles metrológicos sin configurar';
}

export const eligible=(e,today,docs=[])=>diagnostic(e,today,docs)===null;
