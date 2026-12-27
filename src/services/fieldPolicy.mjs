const norm=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const validDate=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
const addMonths=(date,months)=>{if(!validDate(date)||!Number.isInteger(months)||months<=0||months>1200)return '';const d=new Date(date),day=d.getUTCDate();d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+months);const end=new Date(d);end.setUTCMonth(end.getUTCMonth()+1,0);d.setUTCDate(Math.min(day,end.getUTCDate()));return d.toISOString().slice(0,10);};
const archived=d=>d.status==='VIGENTE'&&(d.sourceType==='LINK'?!!d.externalUrl:!!d.url||(d.storageMode==='FIRESTORE_CHUNKS'&&d.chunkCount>0));
const positive=(v,type)=>['CONFORME','APTO','SATISFACTORIO','ACEPTADO',...(type==='calibration'?['CONFORME CON CORRECCIÓN OBLIGATORIA','CONFORME CON CORRECCION OBLIGATORIA']:[]),...(type==='verification'?['VIGILANCIA']:[]),...(type==='maintenance'?['OPERATIVO','REALIZADO']:[])].includes(String(v||'').trim().toUpperCase());
const originalPdf=d=>{const g=d.generatedData||{};return g.pdfOriginal===true && (g.signature?.notRequired===true || String(g.profile||'').startsWith('DETECTOR_COV_PID')) && !!(g.originalFilename||d.fileName) && archived(d);};
const signed=d=>d.signature?.signed===true||d.generatedData?.signature?.signed===true;
export function diagnostic(e,today,docs=[],options={}){
 if(e.releasePending||e.status!=='ACTIVO'||e.activeRecord===false||e.useRestrictions||!e.code||!e.name)return 'Equipo inactivo o con restricciones';
 const plans=e.plans||{},controls=e.currentControl||{};let count=0;
 for(const [base,p,required,modality] of [['calibration',plans.calibration,plans.calibration?.required,plans.calibration?.modality],['verification',plans.verification,plans.verification?.required,plans.verification?.modality],['maintenance',plans.maintenance,plans.maintenance?.preventiveRequired,plans.maintenance?.preventiveModality]]){
 if(!required)continue;const m=String(modality||'').trim().toUpperCase(),both=['AMBAS','AMBOS','BOTH','INTERNO Y EXTERNO','INTERNA Y EXTERNA'].includes(m);const sides=[...(both||['INTERNAL','INTERNA','INTERNO'].includes(m)?['Internal']:[]),...(both||['EXTERNAL','EXTERNA','EXTERNO'].includes(m)?['External']:[])];if(!sides.length)return 'Modalidad sin configurar: '+base;
 for(const side of sides){const scopes=base==='calibration'?(side==='Internal'?(p.internal?.methods||[]).map(x=>'CAL_METHOD:'+(x.id||norm(x.name))):(p.external?.points||[]).map(x=>'EXT_POINT:'+(x.id||norm(x.label||x.setpoint||'punto')))):[];
 const cat=({calibration:'CALIBRACION',verification:'VERIFICACION',maintenance:'MANTENIMIENTO'})[base],cats=[cat+(side==='Internal'?'_INTERNA':'_EXTERNA')];if(base==='maintenance')cats[0]=cat+(side==='Internal'?'_INTERNO':'_EXTERNO');if(side==='External')cats.push(cat);
 for(const scope of scopes.length?scopes:['']){count++;const conditionOnly=base==='maintenance'&&side==='External'&&Number(p.external?.frequencyMonths||0)===0;const label=cat+' '+(side==='Internal'?'interno':'externo')+' '+scope;const pool=docs.filter(d=>cats.includes(d.category)&&d.status==='VIGENTE');let candidates=pool.filter(d=>String(d.scopeKey||d.generatedData?.scopeKey||'')===scope);if(base==='calibration'&&side==='Internal'){
 const method=(p.internal?.methods||[]).find(x=>'CAL_METHOD:'+(x.id||norm(x.name))===scope);
 const summary=controls.calibrationInternal;
 // Legacy captador records may retain a method ID even when the current plan has no explicit method.
 // Only accept a unique signed document for the same flow family; never reuse it across multiple methods.
 const mpEquipment=/captador|particulado|pq\s*200/.test(norm(e.name+' '+e.technical?.model));
 const flowMethod=x=>/caudal|flujo|material particulado/.test(norm(x));
 if(!candidates.length && scopes.length<=1 && pool.length===1 && mpEquipment){
 const d=pool[0],g=d.generatedData||{};
 const flowEvidence=g.profile==='CAPTADOR_MP'||flowMethod(g.calibrationMethod)||/captador mp.*caudal/.test(norm(d.title));
 if(signed(d)&&archived(d)&&flowEvidence&&(!scope||flowMethod(method?.name)||method?.profile==='CAPTADOR_MP')&&(!d.equipmentId||!e.id||d.equipmentId===e.id))candidates=[d];
 }

 if(!candidates.length){const compatible=pool.filter(d=>{const g=d.generatedData||{};const name=norm(g.calibrationMethod);return (signed(d)||originalPdf(d)) && (method&&name&&name===norm(method.name)||method?.id&&g.calibrationMethodId===method.id||scopes.length===1&&summary?.sourceRecordId===d.id&&summary?.scopeKey===scope||scopes.length===1&&pool.length===1&&(!String(d.scopeKey||g.scopeKey||'')||(g.profile==='CAPTADOR_MP'&&/caudal|flujo|material particulado/.test(norm(method?.name))&&/captador|particulado|pq200/.test(norm(e.name+' '+e.technical?.model)))));});if(compatible.length===1)candidates=compatible;}

 }const matches=base==='maintenance'&&side==='External'&&!conditionOnly?candidates.filter(d=>!['CORRECTIVO','POR CONDICION','POR CONDICION/FALLA'].includes(norm(d.generatedData?.maintenanceDetails?.kind).replaceAll('_',' ').toUpperCase())):candidates;if(conditionOnly&&!matches.length){const c=controls.maintenanceExternal;if(c?.sourceRecordId|| (c?.result&&c.result!=='SIN REGISTRO'))return 'Mantenimiento externo por condición: evidencia pendiente';continue;}if(matches.length!==1)return !matches.length&&candidates.length?'Mantenimiento externo periódico pendiente: intervención correctiva no sustituye al preventivo': (matches.length?'Evidencia duplicada: ':'Evidencia faltante: ')+label+' · '+pool.length+' documento(s) vigente(s) en categoría';const d=matches[0],g=d.generatedData||{};if(d.sourceType==='GENERATED'&&!signed(d)&&!(base==='calibration'&&side==='Internal'&&originalPdf(d)))return 'Documento pendiente de firma: '+label;if(!archived(d))return 'Documento sin archivo: '+cat+' '+scope;
 const c=scope?(side==='External'?controls.calibrationExternalPoints?.[scope]:controls.calibrationInternal?.scopeKey===scope?controls.calibrationInternal:null):controls[base+side];
 if(c&&((!positive(c.result,base)&&(!options.reconcileSummary||/NO CONFORME|NO APTO|RECHAZ|FUERA|NO SATISFACTORIO/.test(String(c.result||'').toUpperCase().replaceAll('_',' '))))||(!options.reconcileSummary&&c.sourceRecordId!==d.id)))return 'Resultado o vínculo documental inconsistente: '+label;
 if(!positive(g.result||g.decision,base))return (g.result||g.decision?'Resultado no aceptado ('+String(g.result||g.decision)+')':'Resultado técnico no registrado')+': '+cat+' '+scope;
 if(base==='verification'&&String(g.result||g.decision).toUpperCase()==='VIGILANCIA'){
 const suggestion=String(g.aiSuggestion||'').toUpperCase().replaceAll('_',' ');
 if(/NO CONFORME|NO APTO|RECHAZ|FUERA/.test(suggestion))return 'Vigilancia con evaluación técnica desfavorable: '+label;
 const a=e.vigilanceAuthorization?.[base+side];
 const authorized=a?.documentId===d.id&&a?.expiryDate===(g.nextDate||d.expiryDate)&&a?.approvedBy&&a?.approvedAt&&a?.reason&&a?.followUp;
 if(suggestion!=='VIGILANCIA'&&!authorized){if(options.watchRequests&&d.signature?.signed===true)options.watchRequests.push({key:base+side,documentId:d.id,expiryDate:g.nextDate||d.expiryDate});else return 'Vigilancia pendiente de autorización técnica: '+label;}
 }
 let last=g.date||d.issueDate,next=g.nextDate||d.expiryDate;if(base==='maintenance'&&g.maintenanceDetails?.condition&&g.maintenanceDetails.condition!=='OPERATIVO')return 'Condición posterior no operativa: '+label;if(conditionOnly){if(!validDate(last)||last>today)return 'Fecha de ejecución inconsistente: '+label;if(c&&!options.reconcileSummary&&c.lastDate!==last)return 'Fecha de ejecución inconsistente: '+label;if(options.repairs&&(!c||c.sourceRecordId!==d.id||c.lastDate!==last||!positive(c.result,base)))options.repairs.push({key:base+side,documentId:d.id,lastDate:last,nextDate:'',result:g.result||g.decision,source:d.category});continue;} if(base==='maintenance'&&side==='External'&&!next){
 const calculated=addMonths(last,Number(p.external?.frequencyMonths));
 // Only recover a missing expiry when the existing program corroborates the same execution and interval.
 if(!calculated||(!options.reconcileSummary&&(!c||c.lastDate!==last||c.nextDate!==calculated||!positive(c.result,base)))||(options.reconcileSummary&&c?.lastDate&&c.lastDate!==last)||(options.reconcileSummary&&c?.nextDate&&c.nextDate!==calculated))return 'Mantenimiento externo periódico sin próxima fecha: revise frecuencia y tipo de intervención';
 next=calculated;
 }
 const rects=docs.filter(r=>r.category==='RECTIFICACION_ADMINISTRATIVA'&&r.generatedData?.type==='CALIBRATION_DATE_RECTIFICATION'&&r.generatedData.originalDocumentId===d.id&&r.status==='VIGENTE').sort((a,b)=>String(b.generatedData.approvedAt||'').localeCompare(String(a.generatedData.approvedAt||'')));
 if(rects.length){const r=rects[0],v=r.generatedData;if(base!=='calibration'||side!=='Internal'||!archived(r)||!v.approvedBy||!v.approvedAt||!v.reason||String(r.scopeKey||'')!==scope||v.previousDate!==last||v.previousNextDate!==next)return 'Fechas o rectificación inconsistentes: '+label;last=v.correctedDate;next=v.correctedNextDate;}
 if(c&&!options.reconcileSummary&&(c.lastDate!==last||c.nextDate!==next))return 'Fechas o rectificación inconsistentes: '+label;
 if(!validDate(last)||!validDate(next)||last>today||next<last)return 'Fechas inválidas: '+label; if(next<=today)return 'Vigencia vencida: '+cat+' '+scope;
 if(options.repairs&& (!scope|| (side==='Internal'&&scopes.length===1)) && (!c||!positive(c.result,base)||c.sourceRecordId!==d.id||c.lastDate!==last||c.nextDate!==next||String(c.scopeKey||'')!==scope)) options.repairs.push({key:base+side,documentId:d.id,lastDate:last,nextDate:next,result:g.result||g.decision,source:d.category,scopeKey:scope});
 }} }
 return count>0||e.metrologicalControlRequired===false ? null : 'Controles metrológicos sin configurar';
}

export const eligible=(e,today,docs=[])=>diagnostic(e,today,docs)===null;

export function reconciliation(e,today,docs){const repairs=[],watchRequests=[];const reason=diagnostic(e,today,docs,{reconcileSummary:true,repairs,watchRequests});return {reason,repairs:reason?[]:repairs,watchRequests:reason?[]:watchRequests};}
