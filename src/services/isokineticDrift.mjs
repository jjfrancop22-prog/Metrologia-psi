export const isIsoThermo=e=>/^EI2000?[5678]$/i.test(String(e?.code||'').replace(/[^a-z0-9]/gi,''));
export const isoDefaultEmp=(e,ref)=>/5$/.test(String(e?.code||''))?Number((.015*(ref+273.15)).toFixed(3)):1.1;
export function parseIsoThermo(struct,e){
 const text=struct.text, norm=s=>String(s).replace(/[^a-z0-9]/gi,'').toUpperCase();
 const code=text.match(/C[oó]digo\s*:\s*(EI[ /-]*200[ /-]*0?[5678])\b/i)?.[1];
 if(!code||norm(code).replace('EI2000','EI200')!==norm(e.code).replace('EI2000','EI200'))throw Error('El certificado no identifica el mismo EI-200.');
 const rows=[];let active=false;
 for(const line of struct.pages.flat()){if(/RESULTADOS DE CALIBRACI[ÓO]N/i.test(line))active=true;if(!active)continue;const m=line.match(/^\s*\[?\s*[°º]\s*C\s*\]?\s+(-?\d+(?:[.,]\d+)?)\s+(-?\d+(?:[.,]\d+)?)\s+(-?\d+(?:[.,]\d+)?)\s+(\d+(?:[.,]\d+)?)\s*$/i);if(!m)continue;const [referenceValue,equipmentReading,correction,uncertainty]=m.slice(1).map(x=>Number(x.replace(',','.')));const point=String(Math.round(referenceValue));rows.push({id:point,comparisonKey:point,point,magnitude:'Temperatura',unit:'°C',referenceValue,equipmentReading,correction,error:-correction,uncertainty,sourceValueType:'CORRECCION',emp:isoDefaultEmp(e,referenceValue)});}
 if(!rows.length)throw Error('No se reconoció la tabla de temperatura.');return {rows,certificateNumber:text.match(/Certificado\s*N[º°o.]?\.?\s*[:.]\s*([^\n]+)/i)?.[1]?.trim()||'',dateText:text.match(/Fecha de Calibraci[oó]n del Equipo Bajo Prueba:\s*([^\n]+)/i)?.[1]||''};
}
export function evaluateIsoThermo(rows,previous,date,prevDate,cap=24,confirmed=false,rule='SIMPLE'){
 const months=(Date.parse(date)-Date.parse(prevDate))/86400000/30.4375;
 const evaluated=rows.map(r=>{
 const p=months>0?previous.find(x=>Math.abs(x.referenceValue-r.referenceValue)<=1):null;
 const residualError=r.equipmentReading+r.correction-r.referenceValue;
 const discrepancy=Math.abs((r.equipmentReading-r.referenceValue)-r.error);
 const metric=e=>Math.abs(e)+(rule==='GUARD'?r.uncertainty:0);
 const need=metric(r.error)>r.emp+1e-9;
 const applyCorrection=need&&(r.applyCorrection??confirmed);
 const guard=metric(applyCorrection?residualError:r.error);
 const decision=need&&!applyCorrection?'REQUIERE CONFIRMAR CORRECCIÓN':guard>r.emp+1e-9?'NO CONFORME':applyCorrection?'CONFORME CON CORRECCIÓN OBLIGATORIA':'CONFORME';
 const delta=p?Math.abs(r.error-p.error):null,drift=p?delta/months:null;
 const safeMonths=drift>0?Math.max(0,(.8*r.emp-Math.abs(applyCorrection?residualError:r.error))/drift):null;
 return {...r,previous:p||null,months:p?months:null,delta,drift,safeMonths,residualError,discrepancy,applyCorrection,decision,status:decision,use:guard/r.emp};});
 const pending=evaluated.some(r=>r.decision.startsWith('REQUIERE')),bad=evaluated.some(r=>r.decision==='NO CONFORME'),overall=bad?'NO CONFORME':pending?'PENDIENTE DE CORRECCIÓN':evaluated.some(r=>r.applyCorrection)?'CONFORME CON CORRECCIÓN OBLIGATORIA':'CONFORME';
 const historicalCount=evaluated.filter(r=>r.previous).length;
 const ruleLabel=rule==='GUARD'?'Banda de guarda: |error| + U ≤ EMP':'Aceptación simple: |error| ≤ EMP';
 return {family:'TERMOCUPLA_ISOCINETICA',rule,ruleLabel,overall,conformityDecision:overall,requiresCorrectionConfirmation:pending,usableCount:rows.length,historicalCount,evaluated,currentInterval:24,maxInterval:cap,recommendationMonths:bad||pending?0:Math.min(cap,...evaluated.filter(r=>r.safeMonths!==null).map(r=>Math.floor(r.safeMonths))),reason:ruleLabel+' · '+(historicalCount?'Proyección preventiva por punto; histórico parcial no demuestra estabilidad completa.':'Línea base: hasta 24 meses propuestos, no validados por deriva.'),safetyFactor:.8};
}
