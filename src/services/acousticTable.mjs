// Identify columns by their headings, not by the number of numeric cells.
export function readAcousticTable(text, levels=[94,114]) {
 const rows=new Map(); let level=null, header='';
 const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 for(const raw of text.split('\n')){
  const line=norm(raw); const h=line.match(/medicion de presion sonora en\s*(\d+)\s*db/);
  if(h){level=Number(h[1]);header='';continue;}
  if(/medicion de frecuencia|distorsion/.test(line)){level=null;continue;}
  if(!levels.includes(level))continue;
  if(/[a-z]/.test(line)){header+=' '+line;continue;}
  const n=raw.replace(/−/g,'-').replace(/,/g,'.').match(/[+-]?\d+(?:\.\d+)?/g)?.map(Number)||[];
  if(n.length<5||n.length>7||Math.abs(n[0]-level)>3||Math.abs(n[1]-level)>3)continue;
  const nominalFirst=header.indexOf('nominal')>=0&&header.indexOf('nominal')<header.search(/medido|indicacion|referencia/);
  const measured=n[nominalFirst?1:0], nominal=n[nominalFirst?0:1];
  if(Math.abs(nominal-level)>.001)continue;
  const diff=measured-nominal, reported=n[2];
  if(Math.abs(Math.abs(diff)-Math.abs(reported))>.016)continue;
  const ti=header.indexOf('tolerancia'),ui=header.indexOf('incertidumbre');
  const toleranceFirst=ti>=0&&ui>=0&&ti<ui;
  const uncertainty=n[toleranceFirst?4:3], certificateTolerance=Math.abs(n[toleranceFirst?3:4]);
  if(!(uncertainty>=0&&uncertainty<=3))continue;
  const error=Math.abs(diff)<1e-10?0:Math.sign(diff)*Math.abs(reported);
  rows.set(level,{point:String(level),measured,nominal,error,uncertainty,correction:-error,certificateTolerance,originalError:reported,sourceValueType:'ERROR_DIRECTO_NORMALIZADO'});level=null;
 }
 return [...rows.values()];
}
