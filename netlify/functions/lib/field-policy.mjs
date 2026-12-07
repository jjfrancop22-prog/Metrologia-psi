const norm=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const validDate=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
const archived=d=>d.status==='VIGENTE'&&(d.sourceType==='LINK'?!!d.externalUrl:!!d.url||(d.storageMode==='FIRESTORE_CHUNKS'&&d.chunkCount>0));
const positive=(v,type)=>['CONFORME','APTO','SATISFACTORIO','ACEPTADO',...(type==='maintenance'?['OPERATIVO']:[])].includes(String(v||'').trim().toUpperCase());
export function eligible(e,today,docs=[]){
 if(e.status!=='ACTIVO'||e.activeRecord===false||e.useRestrictions||!e.code||!e.name)return false;
 const plans=e.plans||{},controls=e.currentControl||{};let count=0;
 for(const [base,p,required,modality] of [['calibration',plans.calibration,plans.calibration?.required,plans.calibration?.modality],['verification',plans.verification,plans.verification?.required,plans.verification?.modality],['maintenance',plans.maintenance,plans.maintenance?.preventiveRequired,plans.maintenance?.preventiveModality]]){
 if(!required)continue;const m=String(modality||'').toUpperCase(),both=['AMBAS','AMBOS','BOTH','INTERNO Y EXTERNO','INTERNA Y EXTERNA'].includes(m);const sides=[...(both||['INTERNAL','INTERNA','INTERNO'].includes(m)?['Internal']:[]),...(both||['EXTERNAL','EXTERNA','EXTERNO'].includes(m)?['External']:[])];if(!sides.length)return false;
 for(const side of sides){const scopes=base==='calibration'?(side==='Internal'?(p.internal?.methods||[]).map(x=>'CAL_METHOD:'+(x.id||norm(x.name))):(p.external?.points||[]).map(x=>'EXT_POINT:'+(x.id||norm(x.label||x.setpoint||'punto')))):[];
 const cat=({calibration:'CALIBRACION',verification:'VERIFICACION',maintenance:'MANTENIMIENTO'})[base],cats=[cat+(side==='Internal'?'_INTERNA':'_EXTERNA')];if(base==='maintenance')cats[0]=cat+(side==='Internal'?'_INTERNO':'_EXTERNO');if(side==='External')cats.push(cat);
 for(const scope of scopes.length?scopes:['']){count++;const matches=docs.filter(d=>cats.includes(d.category)&&d.status==='VIGENTE'&&String(d.scopeKey||d.generatedData?.scopeKey||'')===scope);if(matches.length!==1)return false;const d=matches[0],g=d.generatedData||{};if(!archived(d))return false;
 const c=scope?(side==='External'?controls.calibrationExternalPoints?.[scope]:controls.calibrationInternal?.scopeKey===scope?controls.calibrationInternal:null):controls[base+side];
 if(c&&(!positive(c.result,base)||c.sourceRecordId!==d.id))return false;
 if(!positive(g.result||g.decision,base))return false;
 let last=g.date||d.issueDate,next=g.nextDate||d.expiryDate;
 const rects=docs.filter(r=>r.category==='RECTIFICACION_ADMINISTRATIVA'&&r.generatedData?.type==='CALIBRATION_DATE_RECTIFICATION'&&r.generatedData.originalDocumentId===d.id&&r.status==='VIGENTE').sort((a,b)=>String(b.generatedData.approvedAt||'').localeCompare(String(a.generatedData.approvedAt||'')));
 if(rects.length){const r=rects[0],v=r.generatedData;if(base!=='calibration'||side!=='Internal'||!archived(r)||!v.approvedBy||!v.approvedAt||!v.reason||String(r.scopeKey||'')!==scope||v.previousDate!==last||v.previousNextDate!==next)return false;last=v.correctedDate;next=v.correctedNextDate;}
 if(c&&(c.lastDate!==last||c.nextDate!==next))return false;
 if(!validDate(last)||!validDate(next)||last>today||next<=today||next<last)return false;
 }} }
 return count>0||e.metrologicalControlRequired===false;
}
