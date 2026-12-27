// Complementary diagnostics only; do not change the laboratory's acceptance limits.
export function curveDiagnostics(reg){
 const pairs=reg?.pairs||[];if(!reg?.valid||!pairs.length)return null;
 const groups=new Map();for(const {x,y} of pairs){if(!groups.has(x))groups.set(x,[]);groups.get(x).push(y)}
 let pure=0;for(const ys of groups.values()){const avg=ys.reduce((a,b)=>a+b,0)/ys.length;pure+=ys.reduce((a,y)=>a+(y-avg)**2,0)}
 const dfPure=pairs.length-groups.size,dfLack=groups.size-2,lack=Math.max(0,reg.sse-pure);
 const f=dfPure>0&&dfLack>0&&pure>0?(lack/dfLack)/(pure/dfPure):null;
 return {r:Number.isFinite(reg.r2)?Math.sign(reg.m)*Math.sqrt(reg.r2):null,pure,lack,dfPure,dfLack,f,interceptExcludesZero:reg.ciIntercept?.[0]>0||reg.ciIntercept?.[1]<0,residuals:reg.residuals||[]};
}
