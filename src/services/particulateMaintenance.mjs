export function evaluateParticulateFlow({nominal,tolerance,readings,method,traceValid}){
 const n=Number(nominal),t=Number(tolerance), values=readings.map(v=>String(v).trim()===''?NaN:Number(v));
 if(!(n>0&&Number.isFinite(n)&&String(tolerance).trim()!==''&&t>=0&&t<100&&method?.trim()&&traceValid&&values.length&&values.every(v=>Number.isFinite(v)&&v>0)))return {status:'',rows:[]};
 const min=n*(1-t/100),max=n*(1+t/100),rows=values.map(v=>({value:v,deviation:(v-n)/n*100,pass:v>=min-1e-9&&v<=max+1e-9}));
 return {min,max,rows,mean:values.reduce((a,b)=>a+b,0)/values.length,status:rows.every(r=>r.pass)?'CONFORME':'NO_CONFORME'};
}
