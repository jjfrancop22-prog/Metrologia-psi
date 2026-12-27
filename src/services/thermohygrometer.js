// Point-wise temperature / relative humidity certificate reading. No manufacturer defaults.
const norm=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
export const thNumber=v=>v===null||v===undefined||String(v).trim()===''?null:(/^[+−-]?\d+(?:[.,]\d+)?$/.test(String(v).trim())?Number(String(v).trim().replace('−','-').replace(',','.')):null);
export function isThermometerEquipment(e){const n=norm([e?.name,e?.type,e?.family].join(" "));return /\btermometro\b|\bthermometer\b/.test(n)&&!/termohigrom|higrotermomet|tgbh|wbgt|estres termico/.test(n);}
export function isThermohygrometerEquipment(e){return isThermometerEquipment(e)|| /termohigrom|termo higrom|thermohygrom|thermo hygrom|higrotermomet/.test(norm([e?.name,e?.type,e?.family,e?.technical?.template,e?.technical?.type].join(' ')));}
export function thMagnitude(r){const u=norm(r.unit).replace(/\s/g,'');if(['°c','c','celsius'].includes(u))return 'T';if(['%hr','%rh'].includes(u))return 'H';if(u)return '';const m=norm(r.magnitude);return /humedad|humidity/.test(m)?'H':/temperatura|temperature/.test(m)?'T':'';}
export function thKey(r){const mag=thMagnitude(r);const point=thNumber(String(r.point??'').replace(/\s*(?:°\s*C|%\s*(?:HR|RH))\s*$/i,''));return mag&&point!==null?`TH|${mag}|${point}`:'';}
export function thRow(mag,point='',index=0){const r={id:`th-${mag}-${point}-${index}`,magnitude:mag==='T'?'Temperatura':'Humedad relativa',unit:mag==='T'?'°C':'%HR',point:String(point),error:null,uncertainty:null,emp:null,correction:null,applyCorrection:false};return {...r,comparisonKey:thKey(r)};}
export function thEmp(e,row){return thMagnitude(row)==='T'?1:thMagnitude(row)==='H'?5:null;}
export function thDefaultRows(e){return ['T','H'].flatMap(m=>[0,1].map(i=>{const r=thRow(m,'',i);return {...r,emp:thEmp(e,r)}}));}
export function parseThermohygrometerCertificate(struct){
 const pages=struct?.pages||[],text=struct?.text||pages.flat().join('\n'),lines=text.split('\n'),rows=[],warnings=[];
 const metadata=label=>{const line=lines.find(l=>label.test(norm(l)));return line||''};
 const certificateNumber=(text.match(/Certificado\s+N[º°o]\.?\s*(TER-[A-Z0-9-]+(?: PSI)?)/i)||[])[1]||(text.match(/\b(?:CGC|CC)-[A-Z0-9-]+\b/i)||[])[0]||(metadata(/(?:certificado|certificate).*?(?:no\.|numero|n°)/).match(/(?:N[°º]|No\.|numero)\s*:?\s*([A-Z0-9][A-Z0-9/._-]+)/i)||[])[1]||'';
 const dateLine=metadata(/^\s*(?:fecha (?:de )?calibracion|calibration date)\s*:/),date=(dateLine.match(/\b20\d{2}-\d{2}-\d{2}\b/)||[])[0]||(()=>{const m=text.match(/Fecha de Calibraci[oó]n del Equipo Bajo Prueba:\s*(\d{1,2})-([a-z]{3})-(20\d{2})/i);if(!m)return '';const mo=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'].indexOf(m[2].toLowerCase())+1;return mo?`${m[3]}-${String(mo).padStart(2,'0')}-${m[1].padStart(2,'0')}`:''})();
 const identification=(text.match(/(?:\*{3})?C[oó]digo:\s*(EI[- ]?\d+)/i)||[])[1]||(metadata(/^\s*(?:identificacion|identification)\s*:/).split(':').slice(1).join(':').trim());
 let mag='',headers={},active=false;
 const numericTokens=line=>[...line.replace(/−/g,'-').matchAll(/[+-]?\d+(?:[.,]\d+)?/g)].map(m=>thNumber(m[0]));
 const groups=struct?.itemPages?.length?struct.itemPages:pages.map(ls=>ls.map(s=>({items:[{s}]})));
 groups.forEach((page,pi)=>page.forEach(g=>{
  const line=g.items.map(i=>i.s).join(' ').trim(),n=norm(line);
  const next=/resultados.*calibracion.*humedad|humidity calibration results/.test(n)?'H':/resultados.*calibracion.*temperatura|temperature calibration results/.test(n)?'T':'';
  if(next){if(next!==mag||!active)headers={};mag=next;active=true;return;}
  if(/^(el valor de|the (?:relative humidity|temperature) value|nota\b|note\b)/.test(n)){active=false;return;}
  if(!active||!mag)return;
  const labels={coverageFactor:/factor de cobertura|coverage factor/,equipmentReading:/indicacion item|item reading|medida (?:del )?equipo/,referenceValue:/indicacion patron|standard reading|referencia patron/,point:/valor de prueba|test value|punto de calibracion|valor referencial|nominal/,error:/error de medicion|measurement error|error de indicacion/,correction:/correccion|correction/,uncertainty:/incertidumbre|uncertainty/};
  for(const it of g.items){for(const [key,rx] of Object.entries(labels)){if(rx.test(norm(it.s))&&Number.isFinite(it.x))headers[key]={x:it.x+(it.w||0)/2};}}
  if(!/^[+−-]?\d/.test(line))return;
  const vals=numericTokens(line);if(vals.length<3)return;
  let point,error=null,correction=null,uncertainty,equipmentReading=null,referenceValue=null,coverageFactor=null;
  if(headers.point&&headers.uncertainty&&(headers.error||headers.correction)){
   const read=key=>{if(!headers[key])return null;const x=headers[key].x;const candidates=g.items.filter(it=>Number.isFinite(it.x)&&Math.abs(it.x+(it.w||0)/2-x)<22).map(it=>thNumber(it.s.replace(/\s*\([•·*]\)/g,''))).filter(v=>v!==null);return candidates.length===1?candidates[0]:null;};
   equipmentReading=read('equipmentReading');referenceValue=read('referenceValue');point=read('point');error=read('error');correction=read('correction');uncertainty=read('uncertainty');coverageFactor=read('coverageFactor');
  }else return; // Unknown headers/layout: manual review, never guess columns.
  if(point===null||uncertainty===null||uncertainty<0||(error===null&&correction===null)){warnings.push(`Página ${pi+1}: fila incompleta; revisar ${line}`);return;}
  const sourceValueType=error!==null?'ERROR':'CORRECTION';if(error===null)error=-correction;
  const r={...thRow(mag,point,rows.length),error,uncertainty,coverageFactor,correction:correction??-error,equipmentReading,referenceValue,sourceValueType,sourcePage:pi+1,sourceText:line};
  if(rows.some(x=>x.comparisonKey===r.comparisonKey)){warnings.push(`Punto duplicado ${point} ${r.unit}: revisar condiciones antes de comparar.`);return;}
  rows.push(r);
 }));
 // TECNOESCALA: explicit nominal, standard, instrument, correction and U.
 // Headers can span multiple physical lines; unit prefixes are not numeric cells.
 for(let pi=0;pi<pages.length;pi++){
  let section='',header='',ready=false;
  for(const line of pages[pi]){
   const n=norm(line);
   if(/resultados.*calibracion.*(?:temperatura|humedad)/.test(n)){section=/humedad/.test(n)?'H':'T';header='';ready=false;continue;}
   if(!section)continue;
   if(/condiciones ambientales|observaciones|equipos utilizados|^nota\b/.test(n)){section='';continue;}
   const m=line.match(/^\s*\[?\s*(?:[º°]\s*C|%\s*(?:HR|RH))\s*\]?\s+(.+)$/i);
   if(!m){if(!ready){header+=' '+n;ready=/valor referencial/.test(header)&&/referencia patron/.test(header)&&/medida (?:del )?equipo/.test(header)&&/correccion (?:de )?lectura/.test(header)&&/(?:incertidumbre|\bu\s*\(\s*k\s*=\s*2)/.test(header);}continue;}
   if(!ready)continue;
   const unit=/%/.test(line.slice(0,line.indexOf(m[1])))?'H':'T';if(unit!==section)continue;
   const tokens=m[1].trim().split(/\s+/);if(tokens.length!==5)continue;
   const [point,reference,reading,correction,u]=tokens.map(thNumber);
   if([point,reference,reading,correction,u].some(v=>v===null)||u<0)continue;
   if(section==='H'&&(point<0||point>100))continue;
   const r={...thRow(section,point,rows.length),error:-correction,correction,uncertainty:u,referenceValue:reference,equipmentReading:reading,sourceValueType:'CORRECTION',sourceProvider:'TECNOESCALA',sourcePage:pi+1,sourceText:line};
   if(Math.abs(reference-reading-correction)>0.06)warnings.push(`Página ${pi+1}: revisar redondeo o discrepancia de corrección en ${point} ${r.unit}.`);
   const idx=rows.findIndex(x=>x.comparisonKey===r.comparisonKey);if(idx<0)rows.push(r);else rows[idx]=r;
  }
 }
 // ELICROM Taylor 1732: tablas «Valor de Prueba / Indicación Ítem / Indicación Patrón / Error de Medición / Incertidumbre / k / ambiente».
 // Los PDFs contienen texto estructurado por filas; la lectura usa exclusivamente la sección de resultados.
 // No confundir el último valor (condición ambiental) con la incertidumbre.
 if(!rows.length){
  let section='';
  for(const line of lines){
   const n=norm(line).trim();
   if(/resultados de la calibracion(?: en temperatura)?$|temperature calibration results|^calibration results$/.test(n)){section='T';continue;}
   if(/resultados de la calibracion en humedad relativa|relative humidity calibration results/.test(n)){section='H';continue;}
   if(/^(el valor de|the (?:relative humidity|temperature) value|nota\b|note\b|fo\.pec)/.test(n)){section='';continue;}
   if(!section||!/^[\s]*[+-]?\d/.test(line))continue;
   const tokens=line.trim().replace(/[−–]/g,'-').split(/\s+/).filter(Boolean);
   // Elicrom puede marcar «80 (•)» o «20 (·)» fuera de alcance.
   const numeric=tokens.filter(t=>/^[+-]?\d+(?:[.,]\d+)?$/.test(t)).map(thNumber);
   if(numeric.length!==7&&numeric.length!==6)continue;
   const [point,indication,reference,error,u,k]=numeric;
   if(point===null||error===null||u===null||u<0||Math.abs(k-2)>0.2)continue;
   if(Math.abs((indication-reference)-error)>0.035)continue;
   if(section==='T'&&(point< -30||point>1300))continue;
   if(section==='H'&&(point<0||point>100))continue;
   const r={...thRow(section,point,rows.length),error,uncertainty:u,correction:-error,referenceValue:reference,equipmentReading:indication,sourceValueType:'ERROR',coverageFactor:k,sourceProvider:'ELICROM',sourceText:line.trim(),outsideAccreditation:/[•·]/.test(line)};
   if(!rows.some(x=>x.comparisonKey===r.comparisonKey))rows.push(r);
  }
 }
 // Elicrom: "Referencia Patrón | Medida del Equipo | Corrección de Lectura | Incertidumbre (k=2)".
 // Sólo aceptar una tabla con cabeceras inequívocas y cuatro columnas numéricas;
 // el error de indicación es la lectura del equipo menos la referencia (= -corrección).
 if(!rows.length){
  const elicromNumber=v=>thNumber(String(v||'').replace(/\s*\*.*$/,''));
  const findHeader=(group)=>{
   const parts=group.items||[];
   const keys=[/referencia\s+patron|referencia\s+patr[oó]n/,/medida\s+del\s+equipo|lectura\s+del\s+equipo/,/correccion\s+de\s+lectura|correcci[oó]n\s+de\s+lectura/,/incertidumbre/];
   const joined=norm(parts.map(x=>x.s).join(' '));
   if(!keys.every(rx=>rx.test(joined)))return null;
   const columns=[];
   for(const rx of keys){const hits=parts.filter(it=>rx.test(norm(it.s)));if(hits.length===1){columns.push(hits[0].x+(hits[0].w||0)/2);continue;}
    // PDF text can split a header into separate words; use the center of its matching phrase.
    const tokens=parts.map(it=>({it,n:norm(it.s)}));let match=null;
    for(let a=0;a<tokens.length;a++)for(let b=a;b<Math.min(tokens.length,a+5);b++){const phrase=tokens.slice(a,b+1).map(t=>t.n).join(' ');if(rx.test(phrase)){match=tokens.slice(a,b+1);break;}if(match)break;}
    if(!match)return null;columns.push((match[0].it.x+match.at(-1).it.x+(match.at(-1).it.w||0))/2);}
   if(columns.some((x,j)=>j&&x<=columns[j-1]))return null;
   return columns;
  };
  for(let pi=0;pi<groups.length;pi++){
   let cols=null,temperature=false;
   for(const group of groups[pi]){
    const line=group.items.map(it=>it.s).join(' '),n=norm(line);
    if(/resultados\s+de\s+calibracion/.test(n)&&!/%\s*(?:hr|rh)/.test(n))temperature=true;
    if(/resultados\s+de\s+calibracion/.test(n)&&/%\s*(?:hr|rh)/.test(n))temperature=false;
    const header=findHeader(group);if(header){cols=header;continue;}
    if(!cols||!temperature)continue;
    const nums=group.items.filter(it=>elicromNumber(it.s)!==null&&Number.isFinite(it.x));
    if(nums.length!==4)continue;
    const values=nums.map(it=>({value:elicromNumber(it.s),x:it.x+(it.w||0)/2})).sort((a,b)=>a.x-b.x);
    if(values.some((it,j)=>j&&it.x<=values[j-1].x))continue;
    const [reference,reading,correction,u]=values.map(v=>v.value);
    if(u<0||Math.abs((reference-reading)-correction)>0.031)continue;
    const nominal=Math.round(reference); // conservar el valor real por separado
    if(Math.abs(reference-nominal)>0.15)continue;
    const row={...thRow('T',nominal,rows.length),error:-correction,uncertainty:u,correction,referenceValue:reference,equipmentReading:reading,sourceValueType:'CORRECTION',sourceProvider:'CERTIFICADO_CORRECCION',sourcePage:pi+1,sourceText:line};
    if(!rows.some(r=>r.comparisonKey===row.comparisonKey))rows.push(row);
   }
  }
  if(rows.length)warnings.push('Elicrom: corrección convertida a error de indicación (Error = -Corrección). Verifique los puntos, la incertidumbre y la identidad antes de guardar.');
 }
 if(!rows.length){
 let active=false;
 for(const line of lines){const n=norm(line);if(/resultados de calibracion:/.test(n)){active=true;continue;}if(/condiciones ambientales|opiniones|pagina:/.test(n))active=false;if(!active)continue;
 const m=line.match(/^\s*\[?\s*[º°]C\s*\]?\s+([+-]?\d+[.,]\d+)\s+([+-]?\d+[.,]\d+)\s+([+-]?\d+[.,]\d+)\s+(\d+[.,]\d+)\s*$/i);if(!m)continue;
 const [reference,reading,correction,u]=m.slice(1).map(thNumber);if(Math.abs(reference-reading-correction)>.031)continue;const point=Math.round(reference);if(Math.abs(reference-point)>.15)continue;
 rows.push({...thRow('T',point,rows.length),error:-correction,correction,uncertainty:u,referenceValue:reference,equipmentReading:reading,sourceValueType:'CORRECTION',sourceText:line});
 }
 }
 if(!rows.some(r=>r.unit==='°C')||!rows.some(r=>r.unit==='%HR'))warnings.push('Certificado de alcance parcial: confirme qué magnitud se evaluó. La magnitud ausente queda NO EVALUADA.');
 const serial=(text.match(/(?:N[uú]mero de serie|No\. de Serie|Serial Number)\s*:\s*([A-Z0-9-]+)/i)||[])[1]||'';
 return {family:'TERMOHIGROMETRO',certificateNumber,date,identification,serial,rows,warnings};
}
export function thIdentityMatches(a,b){const clean=x=>String(x||'').toUpperCase().replace(/[^A-Z0-9]/g,'');return !!clean(a)&&clean(a)===clean(b);}
export function evaluateThermohygrometerInterval(rows,date,history,currentInterval=12,maxInterval=12,temperatureOnly=false,patternRTD=false){
 const current=Math.max(1,Number(currentInterval)||12),ceiling=Math.max(current,Number(maxInterval)||current),safety=0.80;
 const evaluated=rows.map(r=>{
  const error=thNumber(r.error),emp=thNumber(r.emp)>0?thNumber(r.emp):(temperatureOnly?null:thMagnitude(r)==='T'?1:thMagnitude(r)==='H'?5:null),key=thKey(r),valid=!!key&&error!==null&&emp!==null;
  const previous=key?[...history].filter(h=>thKey(h)===key&&h.date<date&&thNumber(h.error)!==null).sort((a,b)=>b.date.localeCompare(a.date))[0]||null:null;
  const days=previous?(Date.parse(date+'T12:00:00Z')-Date.parse(previous.date+'T12:00:00Z'))/86400000:null;
  const months=Number.isFinite(days)&&days>0?days/30.4375:null,previousError=previous?thNumber(previous.error):null;
  const signedDelta=previous&&error!==null&&previousError!==null?error-previousError:null,delta=signedDelta!==null?Math.abs(signedDelta):null;
  const drift=months&&delta!==null?delta/months:null,annualDrift=drift!==null?drift*12:null;
  const preventiveEmp=emp*0.90; // 10 % margen de alerta preventiva; NO altera el EMP ni la corrección
  const margin=valid?emp-Math.abs(error):null,use=valid?Math.abs(error)/emp:null;
  const preventiveMargin=valid?Math.max(0,emp*safety-Math.abs(error)):null;
  const safeMonths=patternRTD?(previous&&valid&&drift!==null?(drift>0?emp*safety/drift:Infinity):null):valid&&preventiveMargin===0?0:previous&&valid?(drift>0?preventiveMargin/drift:Infinity):null;
  const decision=patternRTD&&valid&&(thNumber(r.uncertainty)===null||thNumber(r.uncertainty)>emp)?'NO EVALUABLE':!valid?'NO EVALUABLE':Math.abs(error)<=emp?'CONFORME':'REQUIERE CORRECCIÓN';
  let status=decision;
  if(decision==='CONFORME'&&previous){if(safeMonths!==null&&Number.isFinite(safeMonths)&&safeMonths<3)status='CRÍTICO';else if((safeMonths!==null&&Number.isFinite(safeMonths)&&safeMonths<current)||(use!==null&&use>=0.80))status='VIGILANCIA';else status='ESTABLE';}
  else if(decision==='CONFORME')status='SIN HISTÓRICO';
  return {...r,emp,preventiveEmp,uncertainty:thNumber(r.uncertainty),previous,days,months,previousError,signedDelta,delta,drift,annualDrift,margin,preventiveMargin,use,safeMonths,status,decision};
 });
 const complete=evaluated.length>0&&evaluated.every(r=>r.decision!=='NO EVALUABLE'),needsCorrection=evaluated.some(r=>r.decision==='REQUIERE CORRECCIÓN');
 const conformityDecision=needsCorrection?'APTO CON CORRECCIÓN':complete?'CONFORME':'NO EVALUABLE';
 const byMagnitude=['T','H'].map(m=>{const pts=evaluated.filter(r=>thMagnitude(r)===m&&r.previous&&r.delta!==null);const worst=pts.length?[...pts].sort((a,b)=>b.delta-a.delta)[0]:null;return {code:m,magnitude:m==='T'?'Temperatura':'Humedad relativa',unit:m==='T'?'°C':'%HR',comparablePoints:pts.length,maxAbsDrift:worst?.delta??null,maxSignedDrift:worst?.signedDelta??null,worstPoint:worst?.point??'',annualizedAbsDrift:worst?.annualDrift??null};});
 const historical=evaluated.filter(r=>r.previous&&r.decision!=='NO EVALUABLE');
 let recommendation=current,reason='Sin histórico comparable: se mantiene provisionalmente el intervalo vigente.';
 if(historical.length){
  const finite=historical.map(r=>r.safeMonths).filter(Number.isFinite),worstSafe=finite.length?Math.min(...finite):Infinity;
  if(Number.isFinite(worstSafe)&&worstSafe<current){recommendation=Math.max(1,Math.floor(worstSafe));reason=`El peor punto proyecta ${worstSafe.toFixed(1)} meses seguros antes de alcanzar su EMP, aplicando margen preventivo del 80 %. Se sugieren ${recommendation} meses.`;}
  else if(ceiling>current){const target=Number.isFinite(worstSafe)?Math.max(current,Math.floor(worstSafe)):ceiling;recommendation=Math.min(ceiling,current+3,target);reason=recommendation>current?`La deriva histórica es estable y permite ampliar de forma escalonada a ${recommendation} meses.`:'La deriva es estable, pero el margen calculado no justifica ampliar el intervalo.';}
  else reason=`La deriva histórica es estable y los errores permanecen dentro del EMP. Se mantienen ${current} meses porque no existe un tope autorizado mayor.`;
 }
 if(temperatureOnly){const finite=evaluated.map(r=>r.safeMonths).filter(Number.isFinite);const min=finite.length?Math.min(...finite):Infinity;recommendation=Math.min(current,Math.max(1,Math.floor(min)));if(!complete||historical.length!==evaluated.length)reason='Comparación incompleta: no ampliar; revisar puntos y EMP.';else reason=min<1?'Revisión inmediata: margen preventivo agotado o inferior a un mes. No aprobar un intervalo automáticamente.':`Proyección hasta 80 % del EMP: ${Number.isFinite(min)?min.toFixed(2)+' meses':'sin deriva observada'}. No ampliar automáticamente.`;}
 if(patternRTD){const finite=historical.map(r=>r.safeMonths).filter(Number.isFinite);recommendation=historical.length?Math.min(ceiling,Math.floor(finite.length?Math.min(...finite):ceiling)):current;reason=historical.length?'Proyección de variación al 80 % del EMP; revisar niveles sin antecedente y comparabilidad del sensor antes de aprobar.':'Sin histórico comparable; intervalo vigente provisional.';}
 if(needsCorrection){recommendation=Math.min(current,recommendation);reason+=' Existen errores fuera del EMP: aplicar y documentar Corrección = −Error; no ampliar el intervalo automáticamente.';}
 recommendation=Math.max(1,Math.round(recommendation));
 const overall=evaluated.some(r=>r.status==='CRÍTICO')?'CRÍTICO':evaluated.some(r=>r.status==='VIGILANCIA')?'VIGILANCIA':complete?(needsCorrection?'ESTABLE CON CORRECCIÓN':historical.length?'ESTABLE':'SIN HISTÓRICO'):'NO EVALUABLE';
 return {family:'TERMOHIGROMETRO',currentInterval:current,maxInterval:ceiling,recommendationMonths:recommendation,safetyFactor:safety,overall,conformityDecision,reason,history,evaluated,byMagnitude};
}

