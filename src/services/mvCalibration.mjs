const num=v=>v==null||String(v).trim()===''?null:Number(String(v).replace(',','.'));
export function mvRisk(error,emp,drift,current=12){const e=num(error),l=num(emp),d=num(drift);if(!Number.isFinite(e)||!Number.isFinite(l)||l<=0)return {status:'DATOS INCOMPLETOS',months:0};const use=Math.abs(e)/l,margin=l-Math.abs(e),safe=d>0?Math.max(0,(.8*l-Math.abs(e))/d):null;return {use,margin,safe,status:use>1?'LÍMITE EXCEDIDO':use>=.8?'ALERTA PREVENTIVA':use>.5?'SEGUIMIENTO':'MARGEN AMPLIO',months:use>1?0:Math.min(12,current,use>=.8?3:safe===null?12:Math.max(1,Math.floor(safe)))};}
// Only explicit labelled values; ambiguous tables require manual transcription.
export function parseMvLabelled(text,code){const t=String(text).replace(/−/g,'-');const ids=[...t.matchAll(/\bMV[- ]?\d+[A-Z]*(?:-\d+)?\b/gi)].map(x=>x[0].replace(/\s/g,'').toUpperCase());if(!ids.length||!ids.includes(code.toUpperCase())||ids.some(x=>x!==code.toUpperCase()))throw Error('Identificación no inequívoca: revise el PDF y transcriba manualmente.');const get=rx=>{const m=[...t.matchAll(rx)];return m.length===1?num(m[0][1]):null};const error=get(/(?:error(?: sistemático)?|systematic error)\s*[:=]\s*([+-]?\d+(?:[.,]\d+)?)\s*mL\b/gi),u=get(/(?:incertidumbre expandida|expanded uncertainty)\s*[:=]\s*([+]?[0-9]+(?:[.,]\d+)?)\s*mL\b/gi),point=get(/(?:volumen nominal|nominal volume)\s*[:=]\s*(\d+(?:[.,]\d+)?)\s*mL\b/gi);if([error,u,point].some(x=>x===null)||u<0)throw Error('Tabla no reconocida inequívocamente. Transcriba los puntos, error y U en mL.');return {error,uncertainty:u,point:String(point)};}

// ELICROM: explicit result table, never infer points from nominal capacity.
export function parseMvCertificate(text,code,{allowUnconfirmed=false,expectedCertificate=""}={}){
 const t=String(typeof text==='string'?text:text.text).replace(/[−–]/g,'-');
 const canon=s=>s.toUpperCase().replace(/\s/g,'').replace(/\d+/g,n=>String(Number(n)));
 const ids=[...t.matchAll(/\bMV[- ]?\d+[A-Z]*(?:-\d+)?\b/gi)].map(m=>canon(m[0]));
 const identityConfirmed=ids.includes(canon(code))&&!ids.some(x=>x!==canon(code)&&x!==canon(code).replace(/-\d+$/,''));
 if(!identityConfirmed&&!allowUnconfirmed)throw Error('Identificación del material no confirmada.');
 const dates=[...new Set([...t.matchAll(/Fecha de Calibraci[oó]n\s*:?\s*(?:Calibration Date\s*:?\s*)?(20\d{2}[-/]\d{1,2}[-/]\d{1,2}|\d{1,2}[-/]\d{1,2}[-/]20\d{2})/gi)].map(m=>{let a=m[1].split(/[-/]/);if(a[0].length!==4)a.reverse();return a.map(x=>x.padStart(2,'0')).join('-')}))];
 const certs=[...new Set([...t.matchAll(/(?:N[°º]\s*)?(CGC-\d+-\d+-\d{2})\b/gi)].map(m=>m[1].toUpperCase()))];
 const rows=[];let active=false;
 for(const line of t.split('\n')){
 if(/Resultados de la Calibraci[oó]n|Valor de Prueba.*Volumen Medido.*Error de Medici[oó]n/i.test(line)){active=true;continue;}
 if(!active)continue;if(/^\s*(Notas|Notes)\b/i.test(line)){active=false;continue;}
 const m=line.trim().match(/^([\d.,]+)\s+([\d.,]+)\s+([+-]?[\d.,]+)\s+([\d.,]+)\s+([\d.,]+)\s+([\d.,]+)\s+([\d.,]+)\s+(Cumple|No cumple|Complies|Does not comply)\b/i);
 if(!m)continue;const [point,measured,error,uncertainty,k,temp,emp]=m.slice(1,8).map(num);
 if(![point,measured,error,uncertainty,k,temp,emp].every(Number.isFinite)||point<=0||emp<=0||uncertainty<0||Math.abs(measured-point-error)>0.00011)throw Error('Fila volumétrica inconsistente; revise el PDF.');
 const duplicate=rows.find(r=>r.point===String(point));if(duplicate){if(duplicate.error===error&&duplicate.uncertainty===uncertainty&&duplicate.measured===measured&&duplicate.emp===emp)continue;throw Error('Puntos duplicados con resultados distintos; revise el PDF.');}
 rows.push({id:'mv-'+point,magnitude:'Error volumétrico',unit:'mL',point:String(point),measured,error,uncertainty,k,temp,emp,certificateEmp:emp});
 }
 if(!rows.length)throw Error('Tabla volumétrica no reconocida; transcriba los puntos reales.');
 const expected=String(expectedCertificate).trim().toUpperCase();
 const certificateNumber=certs.includes(expected)?expected:certs.length===1?certs[0]:'';
 return {rows,date:dates.length===1?dates[0]:null,certificateNumber,certificateCandidates:certs,identityConfirmed,ids};
}
