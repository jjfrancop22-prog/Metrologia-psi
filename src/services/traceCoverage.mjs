import {scope} from './traceScope.mjs';
import {materialState,masterId,usable} from './traceability.mjs';
const norm=x=>String(x??'').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ');
export function scopeKey(s){return [s.analyte,s.internal,s.method,s.area].map(norm).join('|');}
export function catalog(saved){const used=new Set();const rows=[...new Map(scope.map(s=>[scopeKey(s),s])).values()].map(s=>{const key=scopeKey(s);const matches=saved.filter(m=>m.scopeKey===key||(!m.scopeKey&&norm(m.name)===norm(s.analyte)&&[norm(s.internal),norm(s.method)].includes(norm(m.method))));const old=matches.length===1?matches[0]:null;if(old)used.add(old.id);return {...old,id:old?.id||'SAE-'+encodeURIComponent(key),virtual:!old,scopeKey:key,name:s.analyte,method:s.internal,reference:s.method,area:s.area,matrix:old?.matrix||s.matrix||'',range:old?.range||s.range||'',requirements:old?.requirements||[]};});return [...rows,...saved.filter(m=>!used.has(m.id))];}
export function candidates(m,materials){return materials.filter(r=>(r.properties?.length?r.properties:[r]).some(p=>norm(p.analyte)===norm(m.name)&&(!p.method||[norm(m.reference),norm(m.method)].includes(norm(p.method))||p.scopeLinks?.some(z=>norm(z.internal)===norm(m.method)&&norm(z.method)===norm(m.reference))))).map(r=>({...r,status:materialState(r)}));}

// Propuestas calculadas para todo el catálogo, sin alterar evaluaciones aprobadas.
export function propose(m,materials){
 if(m.requirements?.length)return m.requirements;
 const hits=candidates(m,materials);
 return [...new Map(hits.sort((a,b)=>Number(usable(a))-Number(usable(b))).map(x=>[masterId(x),x])).values()].map(x=>({label:x.name,kind:x.type,ref:x.id,evidence:'',purpose:'',proposed:true}));
}
// Match exact internal codes even when PDF extraction splits punctuation.
const compact=x=>norm(x).replace(/[^a-z0-9]/g,'');
const codeRE=/PEE\s*\/\s*LAB\s*[-–]?\s*PSI\s*[-–/]\s*\d+/gi;
const matrixRE=/(?:aguas?\s+(?:de\s+consumo(?:\s+humano)?|potables?|natural(?:es)?|residual(?:es)?|superficiales?|subterr[aá]neas?|marinas?)|suelos?|lodos?)/gi;
const rangeRE=/(?:[<>≤≥]\s*)?\d+(?:[.,]\d+)?\s*(?:a|hasta|[-–—])\s*\d+(?:[.,]\d+)?\s*(?:mg\s*\/\s*(?:L|kg)|[µμu]g\s*\/\s*(?:L|kg)|[µμu]S\s*\/\s*cm|NTU|unidades?\s*(?:de\s*)?pH|pH|%|°C)/gi;
export function recoverScope(text,m){
 const lines=text.split(/\n/).map(x=>x.replace(/\s*\|\s*/g,' | ').trim()).filter(Boolean);
 const key=compact(m.method), name=norm(m.name); if(!key||!name)return null;
 const anchors=lines.map((line,i)=>({line,i,codes:[...line.matchAll(codeRE)].map(x=>compact(x[0]))})).filter(x=>x.codes.length);
 const results=[];
 for(const a of anchors.filter(x=>x.codes.includes(key)&&x.codes.every(c=>c===key))){
  const prev=anchors.filter(x=>x.i<a.i).at(-1)?.i??-1, next=anchors.find(x=>x.i>a.i)?.i??lines.length;
  // Only include adjacent lines when the analyte is not on the anchor itself; never cross another method.
  const same=norm(a.line).includes(name); const windows=[a.line];
  if(!same&&a.i-1>prev)windows.push(lines.slice(a.i-1,a.i+1).join(' | '));
  if(a.i+1<next)windows.push(lines.slice(a.i,a.i+2).join(' | '));
  if(!same&&a.i-1>prev&&a.i+1<next)windows.push(lines.slice(a.i-1,a.i+2).join(' | '));
  for(const line of windows){
   if(!new RegExp('(?:^|[^a-z0-9])'+name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?:$|[^a-z0-9])').test(norm(line)))continue;
   const peers=scope.filter(s=>compact(s.internal)===key&&norm(s.analyte)===name);
   if(peers.length>1&&!compact(line).includes(compact(m.reference)))continue;
   const matrix=line.match(/(?:matriz)\s*[:=]\s*([^|]+)/i)?.[1]?.trim()||[...new Set(line.match(matrixRE)||[])].join('; ');
   const range=line.match(/(?:rango(?: acreditado)?|intervalo)\s*[:=]\s*([^|]+)/i)?.[1]?.trim()||[...new Set(line.match(rangeRE)||[])].join('; ');
   if(matrix&&range){results.push({matrix,range});break;}
  }
 }
 const unique=[...new Map(results.map(r=>[JSON.stringify(r),r])).values()];
 return unique.length===1?unique[0]:null;
}
