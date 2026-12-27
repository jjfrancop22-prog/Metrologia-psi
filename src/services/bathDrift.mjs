export function parseBathRows(struct){
 const rows=[]; for(const page of struct.pages||[]){if(!/correcci[oó]n|correction/i.test(page.join(' '))||!/incertidumbre|uncertainty/i.test(page.join(' ')))continue;
 for(const line of page){let s=line.replace(/−/g,'-').replace(/,/g,'.');if(!/^\s*(?:locaci[oó]n\s*\d+\s*)?[-+]?\d/i.test(s))continue;const loc=s.match(/locaci[oó]n\s*(\d+)/i);if(loc)s=s.slice(loc[0].length);const v=[...s.matchAll(/[-+]?\d+(?:\.\d+)?/g)].map(x=>+x[0]);
 // Single bath summary: nominal, indicator, reference, correction, instability, uniformity, U, optional k.
 if(![7,8].includes(v.length))continue;let [point,indicator,reference,correction,instability,uniformity,uncertainty]=v;
 if(loc&&v.length===8){[point,,indicator,reference,correction,instability,uncertainty]=v;uniformity=null;}
 if(point<10||point>100||Math.abs(indicator-point)>5||Math.abs(reference-indicator-correction)>.035||instability<0||uncertainty<0||(uniformity!==null&&uniformity<0))continue;
 const r={point,location:loc?+loc[1]:null,error:-correction,uncertainty};if(!rows.some(x=>JSON.stringify(x)===JSON.stringify(r)))rows.push(r);
 }}return rows;
}
export function evaluateBath(previous,current,emp,interval){
 const months=(Date.parse(current.date)-Date.parse(previous.date))/86400000/30.4375;
 if(!(months>0)||previous.cert===current.cert||!(emp>0)||!(interval>0)||![previous.error,current.error,previous.uncertainty,current.uncertainty].every(Number.isFinite)||previous.uncertainty<0||current.uncertainty<0||!previous.point||previous.point!==current.point)throw Error('Confirme certificados distintos, fechas, mismo punto/locación, EMP y resultados válidos.');
 const delta=Math.abs(current.error-previous.error),drift=delta/months,guard=Math.abs(current.error)+current.uncertainty,consumption=Math.abs(current.error)/emp*100,project=m=>m<=0?0:drift>0?m/drift:null,preventive=project(.8*emp-Math.abs(current.error)),maximum=project(emp-Math.abs(current.error)),conform=guard<=emp?'CONFORME':'NO DEMOSTRADA',suggestion=conform!=='CONFORME'?0:Math.min(interval,preventive===null?interval:Math.floor(preventive));return {previous,current,emp,months,delta,drift,guard,consumption,preventive,maximum,conform,suggestion};
}
