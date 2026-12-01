/** POL-PSI-MET-01 · vigilancia interna de curvas, versión propuesta 2026-10.
 * Los umbrales son internos y requieren validación documental; no constituyen EMP ni norma.
 */
export const CURVE_POLICY = Object.freeze({id:'POL-PSI-MET-01',version:'2026-10',baseMonths:12,slope:[3,6,10,15],uncertainty:[5,10,15,20],labels:['ESTABLE','VIGILANCIA','ADVERTENCIA','ALERTA','CRÍTICO']});
const finite=x=>Number.isFinite(Number(x))&&x!==''&&x!==null;
export function evaluateCurveInterval({currentSlope,history=[],uncertainties=[],conform=true,currentDate='',intermediateChecksConfirmed=false}={}){
 const valid=history.filter(h=>finite(h.slope)&&Number(h.slope)!==0&&/^\d{4}-\d\d-\d\d$/.test(h.date||'')).sort((a,b)=>b.date.localeCompare(a.date));
 const previous=valid[0]||null;
 const slopeDelta=previous&&finite(currentSlope)?Math.abs((Number(currentSlope)-Number(previous.slope))/Number(previous.slope))*100:null;
 const tier=(value,limits)=>value===null?null:limits.findIndex(limit=>value<=limit)===-1?4:limits.findIndex(limit=>value<=limit);
 const slopeTier=tier(slopeDelta,CURVE_POLICY.slope);
 const comparisons=uncertainties.map(row=>{
   const old=Number(row.previous),now=Number(row.current);
   const delta=finite(row.previous)&&finite(row.current)&&old>0?(now-old)/old*100:null;
   return {...row,previousUPct:delta===null?null:old,delta,tier:tier(delta===null?null:Math.max(0,delta),CURVE_POLICY.uncertainty)};
 });
 const available=[slopeTier,...comparisons.map(x=>x.tier)].filter(x=>x!==null);
 const severity=available.length?Math.max(...available):null;
 const conforming=conform===true&&valid.every(h=>h.result!=='NO CONFORME');
 const stableYears=(()=>{if(!currentDate||!conforming||severity!==0||!valid.length)return 0;const dates=[currentDate,...new Set(valid.map(h=>h.date))].sort((a,b)=>b.localeCompare(a));let years=0;for(let j=1;j<dates.length;j++){const gap=(new Date(dates[j-1]+'T12:00:00Z')-new Date(dates[j]+'T12:00:00Z'))/86400000;if(gap>=270&&gap<=460){years++}else break;}return years;})();
 let months=12,eligibleExtension=false;
 if(severity===2)months=9;
 if(severity===3)months=6;
 if(severity===4)months=3;
 if(severity===0&&conforming&&intermediateChecksConfirmed&&comparisons.length&&comparisons.every(x=>x.tier!==null)){
   if(stableYears>=3){months=24;eligibleExtension=true;}
   else if(stableYears>=2){months=18;eligibleExtension=true;}
 }
 // Sin histórico comparable o falta de conformidad: no autorizar ampliación ni reducir automáticamente.
 if(!conforming||severity===null)months=12;
 const label=severity===null?'SIN HISTÓRICO COMPARABLE':CURVE_POLICY.labels[severity];
 const reasons=[`POL-PSI-MET-01: pendiente ${slopeDelta===null?'sin comparación':slopeDelta.toFixed(2)+'%'}.`, `Incertidumbre: ${comparisons.filter(x=>x.delta!==null).length} niveles comparables.`, `Clasificación de vigilancia: ${label}.`, `Evidencia anual consecutiva: ${stableYears} año(s).`];
 if(!conforming)reasons.push('Existe incumplimiento o histórico no conforme: investigar antes de aprobar.');
 if(eligibleExtension)reasons.push('Ampliación solo elegible para aprobación técnica, con controles intermedios confirmados.');
 else if(months<12)reasons.push('Reducción orientativa: confirmar riesgo y evidencia adicional; no automática.');
 else reasons.push('Intervalo ordinario de referencia: 12 meses.');
 return {months,label,severity,delta:slopeDelta,previous,levelComparisons:comparisons.map(x=>({...x,changePct:x.delta,currentUPct:x.current,status:x.tier===null?'SIN COMPARACIÓN':CURVE_POLICY.labels[x.tier]})),stableYears,eligibleExtension,reason:reasons.join(' '),policy:CURVE_POLICY.id,policyVersion:CURVE_POLICY.version,requiresApproval:true};
}
