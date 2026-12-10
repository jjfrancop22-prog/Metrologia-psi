// Shared interval engine. Signed errors and uncertainty are independent inputs.
const finite=v=>v!==null&&v!==undefined&&v!==''&&Number.isFinite(Number(v));
const time=v=>Date.parse(v); const month=365.2425/12*86400000;
export function evaluateDrift({date,error,U,emp,currentInterval,history=[],preventiveFraction=.8}){
 const current=Math.max(1,Math.min(12,Math.round(Number(currentInterval)||4)));
 const fraction=finite(preventiveFraction)&&preventiveFraction>0&&preventiveFraction<=1?Number(preventiveFraction):.8;
 const valid=finite(error)&&finite(U)&&Number(U)>=0&&finite(emp)&&Number(emp)>0&&Number.isFinite(time(date));
 const seen=new Set(); const prior=history.filter(p=>finite(p.error)&&Number.isFinite(time(p.date))&&time(p.date)<time(date)).sort((a,b)=>time(b.date)-time(a.date)).filter(p=>{const k=new Date(time(p.date)).toISOString().slice(0,10);if(seen.has(k))return false;seen.add(k);return true});
 const p=prior[0], elapsed=p?(time(date)-time(p.date))/month:null,delta=valid&&p?Number(error)-Number(p.error):null;
 const latest=delta!==null&&elapsed>0?delta/elapsed:null;
 const points=valid?[...prior.map(q=>({x:(time(q.date)-time(date))/month,y:Number(q.error)})),{x:0,y:Number(error)}]:[];
 let slope=null,dispersion=null;
 if(points.length>=3){const n=points.length,x=points.reduce((s,q)=>s+q.x,0)/n,y=points.reduce((s,q)=>s+q.y,0)/n,xx=points.reduce((s,q)=>s+(q.x-x)**2,0);if(xx>0){slope=points.reduce((s,q)=>s+(q.x-x)*(q.y-y),0)/xx;dispersion=Math.sqrt(points.reduce((s,q)=>s+(q.y-y-slope*(q.x-x))**2,0)/(n-2));}}
 const guard=valid?Math.abs(Number(error))+Number(U):null,limit=valid?fraction*Number(emp):null,use=valid?100*guard/Number(emp):null;
 let months=current,state='HISTÓRICO LIMITADO',reason='Mantener intervalo vigente; evidencia insuficiente para ampliar.',safe=null;
 if(!valid){state='DATOS INCOMPLETOS';reason='Revisar datos antes de aprobar el intervalo.';}
 else if(guard>emp){months=1;state='NO CONFORME';reason='Requiere acción técnica antes de retornar al uso; revisar intervalo tras restablecer conformidad.';}
 else if(guard>=limit){months=Math.min(current,3);state='VIGILANCIA';reason='Margen preventivo alcanzado; reforzar verificaciones intermedias.';}
 else if(latest!==null){const rates=slope===null?[latest]:[latest,slope];safe=0;for(let m=1;m<=12;m++){if(rates.some(r=>Math.abs(Number(error)+r*m)+Number(U)>limit))break;safe=m;}months=Math.min(current,Math.max(1,safe));state=months<current?'VIGILANCIA':slope===null?'HISTÓRICO LIMITADO':'TENDENCIA EVALUADA';reason=months<current?'La proyección preventiva indica reducir el intervalo.':'Mantener intervalo; la proyección no justifica reducirlo. Ampliación requiere evidencia adicional.';}
 return {months,label:months<current?'REDUCIR':'MANTENER',state,reason,currentInterval:current,historyCount:prior.length,previousDate:p?.date||'',previousCode:p?.code||'',previousError:p?Number(p.error):null,currentError:finite(error)?Number(error):null,currentU:finite(U)?Number(U):null,deltaError:delta,monthsBetween:elapsed,driftPerMonth:latest,regressionSlope:slope,residualDispersion:dispersion,emp:finite(emp)?Number(emp):null,guard,preventiveLimit:limit,preventiveFraction:fraction,margin:valid?Math.max(0,limit-guard):null,empUsePct:use,safeMonths:safe,basis:'ILAC-G24:2022 / OIML D 10:2022; política preventiva LAB-PSI. Proyección orientativa con U constante; aprobación técnica requerida.',evaluatedAt:new Date().toISOString()};
}
