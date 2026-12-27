export function mvLevels(family,name,capacity,min,configured=''){
 const cap=Number(capacity), low=Number(min); if(!(cap>0))return [''];
 const multi=['GRADUADA','PROBETA','MICRO_VARIABLE','DISPENSADOR','DILUIDOR'].includes(family)||/graduad|variable/i.test(name||'');
 if(!multi)return [cap];
 const explicit=String(configured).split(/[;\n|]/).map(x=>Number(x.trim().replace(',','.'))).filter(x=>x>0&&x<=cap);
 if(explicit.length>=2)return [...new Set(explicit)].sort((a,b)=>a-b);
 const start=low>0&&low<cap?low:cap*0.2;
 return [...new Set([start,Math.max(start,cap/2),cap].map(x=>Number(x.toPrecision(10))))];
}
