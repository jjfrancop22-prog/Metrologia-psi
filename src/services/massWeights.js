export const limits={E2:[.03,.04,.05,.06,.08,.1,.16],F1:[.1,.12,.16,.2,.25,.3,.5],F2:[.3,.4,.5,.6,.8,1,1.6],M1:[1,1.2,1.6,2,2.5,3,5]};
export const masses=[1,2,5,10,20,50,100];
export function evaluateMass(rows,previous,months){return rows.map(r=>{const error=Number(((r.mass-r.nominal)*1000).toFixed(6)),guard=Math.abs(error)+r.uncertainty,p=previous.find(x=>x.nominal===r.nominal),delta=p&&months>0?Math.abs(error-p.error):null,drift=delta===null?null:delta/months,margin=.8*r.emp-guard;return {...r,error,previousError:delta===null?null:p.error,guard,useEmp:100*guard/r.emp,deltaError:delta,driftPerMonth:drift,safeMonths:delta===null?null:margin<=0?0:drift>0?Math.max(0,Math.floor(margin/drift)):null,status:guard>r.emp+1e-9?'NO CONFORME':r.uncertainty>r.emp/3+1e-9?'REVISAR U':margin<0?'ALERTA 80%':'CONFORME'};});}
export function parseMassLines(lines){const out=[];for(const line of lines){const m=line.match(/(?:^|\s)\d{1,2}[.,]\d+\s*\/\s*\d{1,2}[.,]\d+\s+(\d+)\s+[-–—]\s+\d+[.,]\d+\s+(\d+[.,]\d+)\s+±?\s*(\d+[.,]\d+)/);if(m)out.push({nominal:+m[1],mass:Number(m[2].replace(',','.')),uncertainty:Number(m[3].replace(',','.'))});}return out;}
// Accept tabular text copied from a certificate, including compact three-column rows.
export function parseMassTable(text){
 const out=[];const num=s=>Number(s.replace(',','.'));
 for(const raw of String(text).split(/\r?\n/)){
  const line=raw.replace(/[−–—]/g,'-').replace(/\|/g,' ').trim();
  const full=line.match(/(?:^|\s)\d{1,2}[.,]\d+\s*\/\s*\d{1,2}[.,]\d+\s+(\d+(?:[.,]\d+)?)\s+(?:-\s+)?\d+[.,]\d+\s+(\d+[.,]\d+)\s*(?:±|\+\s*\/\s*-|\+|-)?\s*(\d+[.,]\d+)\s*$/);
  const short=line.match(/^(\d+(?:[.,]\d+)?)\s+(\d+[.,]\d+)\s*(?:±|\+\s*\/\s*-|\+|-)?\s*(\d+[.,]\d+)$/);
  const m=full||short;if(!m)continue;const [nominal,mass,uncertainty]=m.slice(1).map(num);
  if(nominal>0&&mass>0&&Math.abs(mass-nominal)<nominal*.01&&uncertainty>=0)out.push({nominal,mass,uncertainty});
 }
 return out;
}

// OIML R111-1, table 1, subgram values in mg.
const smallMasses=[.001,.002,.005,.01,.02,.05,.1,.2,.5];
const smallLimits={E2:[.006,.006,.006,.008,.01,.012,.016,.02,.025],F1:[.02,.02,.02,.025,.03,.04,.05,.06,.08],F2:[.06,.06,.06,.08,.1,.12,.16,.2,.25],M1:[.2,.2,.2,.25,.3,.4,.5,.6,.8]};
export function massEmp(cls,n){return limits[cls]?.[masses.indexOf(n)]??smallLimits[cls]?.[smallMasses.indexOf(n)];}
export function massPreset(code){const key=String(code||'').toUpperCase().replace(/[^A-Z0-9]/g,'');if(['PF05','PF5'].includes(key))return {date:'2024-04-13',series:'000686',certificate:'0033116-24 / 0033117-24',rows:[{nominal:.2,mass:.200001,uncertainty:.020,cls:'F1',certificate:'0033116-24'},{nominal:.001,mass:.001000,uncertainty:.020,cls:'F2',certificate:'0033117-24'}]};if(['PF06','PF6'].includes(key))return {date:'2025-04-13',series:'39385',certificate:'0033109-24',rows:masses.map((nominal,i)=>({nominal,mass:[.999992,2.000022,4.999981,9.999980,19.999961,49.99988,99.99975][i],uncertainty:[.033,.040,.053,.067,.083,.1,.17][i],cls:'F1',certificate:'0033109-24'}))};return null;}
