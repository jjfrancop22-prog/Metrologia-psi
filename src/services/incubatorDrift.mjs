export function parseIncubatorThermalReport(struct,target=null){
 const lines=struct.pages?.flat()||String(struct.text||'').split('\n'); const text=lines.join('\n');
 const certificateNumber=text.match(/\bCGC-\d{3,6}-\d{2,4}-\d{2,4}\b/i)?.[0]||'';
 const date=text.match(/Fecha de Ensayo[^\d]{0,100}(20\d{2}-\d{2}-\d{2})/i)?.[1]||'';
 const equipmentCode=text.match(/\bEI\s*[-/]\s*\d+/i)?.[0]||'';
 const serial=text.match(/(?:No\. de Serie|N[°º] de Serie)\s*([\w.\/-]+)/i)?.[1]||'';
 const rows=[]; const token='(?:No Aplica|[-+]?\\d+(?:[.,]\\d+)?)'; const pattern=new RegExp('^\\s*('+Array(8).fill(token).join(')\\s+(')+')\\s+(No cumple|Cumple)\\s*$','i');
 for(const line of lines){const m=String(line).replace(/−/g,'-').match(pattern);if(!m)continue;const v=m.slice(1,9).map(x=>/aplica/i.test(x)?null:Number(x.replace(',','.')));const [setpoint,indicator,reference,correction,instability,inhomogeneity,uncertainty,reportedTolerance]=v;
 if(![setpoint,reference,instability,inhomogeneity,uncertainty,reportedTolerance].every(Number.isFinite)||uncertainty<0||reportedTolerance<=0||instability<0||inhomogeneity<0||Math.abs(setpoint-reference)>5)continue;
 if(target!==null&&Number.isFinite(Number(target))&&Math.abs(setpoint-Number(target))>.05)continue;
 if(indicator!==null&&correction!==null&&Math.abs(reference-indicator-correction)>.035)continue;
 rows.push({setpoint,indicator,reference,correction,error:Number((setpoint-reference).toFixed(6)),instability,inhomogeneity,uncertainty,reportedTolerance,reportedCompliance:m[9],basis:'CONSIGNA_REFERENCIA'});
 }return {family:'INCUBADORA',certificateNumber,date,equipmentCode,serial,rows,strict:rows.length===1?rows[0]:null};
}
