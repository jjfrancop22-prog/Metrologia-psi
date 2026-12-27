const clean=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const compact=s=>clean(s).replace(/[^a-z0-9]/g,'');
const code=/PEE\s*\/\s*LAB\s*[-–]?\s*PSI\s*[-–/]\s*\d+/i;
export function scopeTablePage(items,previous){
 const lines=[];for(const t of items.filter(t=>t.str?.trim())){const x=t.transform[4],y=t.transform[5];let r=lines.find(r=>Math.abs(r.y-y)<=2.5);if(!r){r={y,items:[]};lines.push(r)}r.items.push({...t,x});}lines.sort((a,b)=>b.y-a.y);for(const r of lines)r.items.sort((a,b)=>a.x-b.x);
 let cols=previous,active=null;const output=[];const flush=()=>{if(active)output.push(active.map(c=>c.join(' ').trim()));active=null};
 for(const r of lines){const h=r.items.map(t=>clean(t.str));const find=s=>r.items[h.findIndex(v=>v.includes(s))]?.x;const xs=[find('producto'),find('ensayo'),find('tecnica'),find('rango'),find('metodo interno'),find('metodo referencia')];if(xs.every(Number.isFinite)&&xs.every((x,i)=>!i||x>xs[i-1])){flush();cols=xs;continue}if(!cols)continue;
 const cells=Array.from({length:6},()=>[]);for(const t of r.items){let i=cols.findLastIndex(x=>t.x>=x-15);if(i>=0)cells[i].push(t.str)}const v=cells.map(c=>c.join(' '));if(/^(?:f\s*pa|p[aá]g\b)/i.test(v.join(' ').trim())){flush();continue}
 const newRow=code.test(v[4])|| (v[1]&&v[3]&&/\d/.test(v[3]));
 if(newRow){flush();active=cells;}else if(active){for(let i=0;i<6;i++)if(v[i])active[i].push(v[i]);}else if(v[1]||v[0])active=cells;
 }flush();return {columns:cols,rows:output};
}
const aliases={solidosuspendidostotales:'solidostotalessuspendidos',solidosdisueltostotales:'solidostotalesdisueltos',dqo:'demandaquimicadeoxigeno',dbo5:'demandabioquimicadeoxigeno'};
const refs=s=>[...String(s||'').matchAll(/\b(?:31\d{2}[A-Z]?|8\d{3}|\d{3}\.\d)\b/gi)].map(x=>compact(x[0]));
export function recoverTable(rows,m){const key=compact(m.method),name=compact(m.name);const matches=rows.filter(r=>compact(r[4])===key&&(compact(r[1])===name||compact(r[1]).startsWith(name)||compact(r[1]).startsWith(aliases[name]||'\0')));const ref=refs(m.reference)[0];const selected=ref?matches.filter(r=>refs(r[5]).includes(ref)):matches;const usable=selected.length?selected:matches.length===1&&!refs(matches[0][5]).length?matches:!ref?matches:[];const unique=[...new Map(usable.filter(r=>r[0]&&r[3]).map(r=>{const v={matrix:r[0].replace(/\s+(?=aguas?\b)/gi,'; '),range:r[3],technique:r[2],reference:r[5],page:r.page||0};return [JSON.stringify([v.matrix,v.range,v.technique,v.reference]),v]})).values()];if(!unique.length)return null;return {matrix:[...new Set(unique.flatMap(v=>v.matrix.split(';').map(x=>x.trim())))].join('; '),range:[...new Set(unique.map(v=>v.range))].join('; '),scopeEntries:unique};}
