export function correctionProposal(record){
 const g=record?.generatedData||{}, t=g.intervalAnalysis?.thermohygrometer, p=t?.current;
 if(!t?.reviewed||!p?.rows?.length||p.warnings?.length)throw Error('Certificado sin lectura completa revisada. Revise el control externo.');
 if(!g.certificateNumber||!g.date||p.certificateNumber!==g.certificateNumber||p.date!==g.date)throw Error('Número o fecha del PDF no coinciden con el registro.');
 const seen=new Set(); const n=v=>v==null||String(v).trim()===''?NaN:Number(String(v).replace(',','.'));
 const rows=p.rows.map(r=>{const unit=r.unit, point=String(r.point??''), u=n(r.uncertainty),err=n(r.error);let ind=n(r.equipmentReading),ref=n(r.referenceValue);
 // Recover legacy rows only from the explicit seven-column certificate layout.
 if(!Number.isFinite(ind)||!Number.isFinite(ref)){
 const tokens=String(r.sourceText||'').trim().replace(/−/g,'-').split(/\s+/).filter(x=>!/^\([•·*]\)$/.test(x));
 const a=tokens.map(n);
 if(a.length===7&&a.every(Number.isFinite)&&a[0]===n(point)&&Math.abs(a[3]-err)<1e-8&&Math.abs(a[4]-u)<1e-8&&a[5]>0&&Math.abs(a[1]-a[2]-err)<=0.035){ind=a[1];ref=a[2];}
 }
 const key=unit+'|'+point;
 if(!['°C','%HR'].includes(unit)||!point||seen.has(key)||![ind,ref,u,err].every(Number.isFinite)||u<0||Math.abs(ind-ref-err)>0.035)throw Error('Punto incompleto o inconsistente: '+point+' '+unit+'. No se reemplazó la tabla.');seen.add(key);
 return {magnitude:unit==='°C'?'TEMPERATURA':'HUMEDAD_RELATIVA',point,indication:String(ind),referenceValue:String(ref),correction:String(Number((-err).toFixed(10))),unit,uncertainty:String(u)};});
 if(!rows.some(r=>r.unit==='°C')||!rows.some(r=>r.unit==='%HR'))throw Error('Se requieren ambas magnitudes.');return rows;
}

// Import only reviewed, conforming incubator results from the equipment dossier.
export function incubatorCorrectionProposal(record){
 const g=record?.generatedData||{}, a=g.intervalAnalysis||{}, p=a.incubator?.current, rows=a.rows||[];
 const n=v=>v==null||String(v).trim()===''?NaN:Number(String(v).replace(',','.'));
 if(!g.certificateNumber||!g.date||!a.incubator||!rows.length)throw Error('No hay evaluación de incubadora archivada.');
 if(!['CONFORME','CONFORME CON CORRECCIÓN OBLIGATORIA'].includes(a.conformityDecision||a.overall))throw Error('La evaluación no es conforme.');
 if(p&&(p.certificateNumber!==g.certificateNumber||(p.date&&p.date!==g.date)))throw Error('Número o fecha del PDF no coinciden con el registro.');
 const seen=new Set();
 return rows.map(r=>{
 const point=String(r.point??'').trim(), error=n(r.error), u=n(r.uncertainty), emp=n(r.emp), correction=n(r.correction);
 if(!point||seen.has(point)||![error,u,emp,correction].every(Number.isFinite)||u<0||emp<=0||u>emp||Math.abs(error+correction)+u>emp+1e-9||Math.abs(error+correction)>1e-8)throw Error('Corrección o punto inconsistente: '+point);
 if(Math.abs(error)+u>emp+1e-9&&r.applyCorrection!==true)throw Error('Confirme la aplicación de la corrección en el control externo.');
 seen.add(point);
 const matches=(p?.rows||[]).filter(x=>n(x.setpoint)===n(point)); const x=matches.length===1?matches[0]:null;
 const verified=x&&Math.abs(n(x.error)-error)<1e-8&&Math.abs(n(x.uncertainty)-u)<1e-8&&Math.abs(n(x.correction)-correction)<1e-8&&Math.abs(n(x.reference)-n(x.indicator)-correction)<=0.035;
 return {magnitude:'TEMPERATURA',point,indication:verified?String(x.indicator):'',referenceValue:verified?String(x.reference):'',correction:String(correction),unit:'°C',uncertainty:String(u)};
 });
}

// Acoustic reference: use archived reviewed values, never nominal as measured reading.
export function acousticCorrectionProposal(record){
 const g=record?.generatedData||{}, a=g.intervalAnalysis||{};
 const n=v=>v==null||String(v).trim()===''?NaN:Number(String(v).replace(',','.'));
 if(!g.certificateNumber||!g.date||(a.family!=='CALIBRADOR_ACUSTICO'&&a.decisionRule!=='ACOUSTIC_SPL_GUARD_DRIFT_V2')||!['CONFORME','CONFORME CON CORRECCIÓN OBLIGATORIA'].includes(a.conformityDecision||a.overall))throw Error('Archive primero la evaluación acústica conforme del certificado vigente.');
 const rows=a.evaluated?.length?a.evaluated:a.rows||[];
 if(rows.length!==2)throw Error('Se requieren exactamente los niveles 94 y 114 dB.');
 return [94,114].map(point=>{
 const matches=rows.filter(r=>n(r.point)===point&&r.unit==='dB');
 if(matches.length!==1)throw Error('Nivel faltante o duplicado: '+point+' dB');
 const r=matches[0], error=n(r.error),u=n(r.uncertainty),emp=n(r.emp),c=n(r.correction);
 if(![error,u,emp].every(Number.isFinite)||u<0||emp<=0||u>emp|| (Math.abs(error)+u>emp+1e-9&&(!r.applyCorrection||!Number.isFinite(c)||Math.abs(error+c)+u>emp+1e-9)))throw Error('Evaluación inconsistente en '+point+' dB');
 if(Number.isFinite(c)&&Math.abs(c+error)>1e-8)throw Error('Revise el signo de corrección en '+point+' dB');
 return {magnitude:'PRESION_SONORA',point:String(point),indication:'',referenceValue:'',correction:String(Number((-error).toFixed(10))),unit:'dB',uncertainty:String(u)};
 });
}

// Generic import from reviewed structured external calibration, not from nominal values.
export function genericCorrectionProposal(record){
 const g=record?.generatedData||{}, a=g.intervalAnalysis||{};
 if(!g.certificateNumber||!g.date||!['CONFORME','CONFORME CON CORRECCIÓN OBLIGATORIA'].includes(a.conformityDecision||a.overall))throw Error('No hay evaluación estructurada conforme. Revise el PDF e ingrese los datos manualmente.');
 const rows=a.rows||a.evaluated||[], seen=new Set();
 const n=v=>v==null||String(v).trim()===''?NaN:Number(String(v).replace(',','.'));
 if(!rows.length)throw Error('Certificado sin puntos estructurados. Revise el PDF.');
 return rows.map(r=>{const point=String(r.point??'').trim(),unit=String(r.unit||'').trim(),e=n(r.error),u=n(r.uncertainty),c=n(r.correction),emp=n(r.emp),key=[r.magnitude,point,unit].join('|');
 if(!point||!unit||seen.has(key)||![e,u,emp].every(Number.isFinite)||u<0||emp<=0||u>emp|| (Number.isFinite(c)&&Math.abs(c+e)>1e-8)|| (Math.abs(e)+u>emp+1e-9&&!r.applyCorrection))throw Error('Punto no recuperable con seguridad: '+point+' '+unit);seen.add(key);
 return {magnitude:unit==='°C'?'TEMPERATURA':unit==='%HR'?'HUMEDAD_RELATIVA':unit==='dB'?'PRESION_SONORA':'OTRA',point,unit,indication:'',referenceValue:'',correction:String(Number((-e).toFixed(10))),uncertainty:String(u)};});
}

// Current certificate only: historical comparability is independent of corrections.
export function universalCorrectionProposal(record){
 const g=record?.generatedData||{}, a=g.intervalAnalysis||{};
 if(!g.certificateNumber||!g.date)throw Error('Falta identificación del certificado vigente.');
 const n=v=>v==null||String(v).trim()===''?NaN:Number(String(v).replace('−','-').replace(',','.'));
 const pick=(r,keys)=>keys.map(k=>n(r?.[k])).find(Number.isFinite);
 const key=r=>[String(r.section||r.magnitude||'').toLowerCase(),String(r.unit||''),String(r.point??r.setpoint??r.nominal??'')].join('|');
 if(a.family==='BANO_MARIA'||a.method==='BANO_MARIA_ERROR_U_PG0410_PG0414'){
 const p=a.thermalComparison?.current;
 if(!p||p.cert!==g.certificateNumber||p.date!==g.date)throw Error('Baño María: número o fecha no coinciden con el certificado vigente.');
 const point=String(p.point??'').trim(), error=n(p.error), u=n(p.uncertainty);
 if(!point||!Number.isFinite(error)||!Number.isFinite(u)||u<0)throw Error('Baño María: complete punto, error e incertidumbre en el control externo.');
 const ind=n(p.indicator),ref=n(p.reference),both=Number.isFinite(ind)&&Number.isFinite(ref)&&Math.abs(ref-ind+error)<=0.035;
 return [{magnitude:'TEMPERATURA',point,unit:'°C',indication:both?String(ind):'',referenceValue:both?String(ref):'',error:String(error),correction:String(Number((-error).toFixed(10))),uncertainty:String(u),source:'Baño María · evaluación archivada'}];
 }
 if(a.lux)throw Error('Iluminancia: el certificado utiliza un factor multiplicativo FC. Revise el factor archivado y regístrelo como factor, no como corrección aditiva.');
 const sources=Object.values(a).filter(v=>v?.current?.rows?.length).map(v=>v.current).filter(p=>(!p.certificateNumber||p.certificateNumber===g.certificateNumber)&&(!p.date||p.date===g.date));
 const parsed=sources.flatMap(p=>p.rows), evaluated=a.rows?.length?a.rows:a.evaluated||[];
 const base=parsed.length?parsed:evaluated;
 const seen=new Set(), rows=[];
 for(const r of base){
 const point=String(r.point??r.setpoint??r.nominal??'').trim(),unit=String(r.unit|| (a.incubator?'°C':'')).trim();
 const label=String(r.section||r.magnitude||''); const k=key(r);
 if(!point||!unit||seen.has(k))continue;
 let error=pick(r,['error']), correction=pick(r,['correction']);
 if(error===undefined&&correction!==undefined)error=-correction;
 if(correction===undefined&&error!==undefined)correction=-error;
 if(error===undefined||Math.abs(error+correction)>1e-8)continue;
 const indication=pick(r,['equipmentReading','indication','indicator','reading']); const reference=pick(r,['referenceValue','reference','standardReading']); const u=pick(r,['uncertainty','u']);
 if(u!==undefined&&u<0)continue;
 const magnitude=/bulbo|globo|wbgt/i.test(label)?label:unit==='°C'?'TEMPERATURA':unit==='%HR'?'HUMEDAD_RELATIVA':unit==='dB'?'PRESION_SONORA':label||'OTRA';
 seen.add(k);rows.push({magnitude,point,unit,indication:String(indication??''),referenceValue:String(reference??''),error:String(error),correction:String(correction),uncertainty:String(u??''),source:parsed.length?'Lectura archivada':'Evaluación archivada'});
 }
 if(!rows.length)throw Error('No hay puntos recuperables en el certificado archivado. Revise el PDF e ingrese los datos manualmente.');
 return rows;
}
