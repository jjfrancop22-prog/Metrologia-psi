// Modelo preliminar gravimétrico, unidades internas g, mL, °C.
export function evaluateMvVerification({nominal,emp,masses,z,components,k,randomLimit=null,piston=false}){
 const valid=x=>x!==''&&x!=null&&Number.isFinite(Number(x));
 if(![nominal,emp,z,k].every(valid)||Math.min(+nominal,+emp,+z,+k)<=0||masses.length<2||masses.some(x=>!valid(x)||+x<=0)||!components.length||components.some(x=>!valid(x)||+x<0)||(piston&&(!valid(randomLimit)||+randomLimit<=0)))return null;
 const volumes=masses.map(x=>+x*+z),mean=volumes.reduce((a,b)=>a+b,0)/volumes.length,s=Math.sqrt(volumes.reduce((a,b)=>a+(b-mean)**2,0)/(volumes.length-1)),error=mean-nominal,uc=Math.hypot(s/Math.sqrt(volumes.length),...components.map(Number)),U=uc*k,ratio=100*(Math.abs(error)+U)/emp;
 const decision=Math.abs(error)-U>emp?'NO CONFORME':ratio<=100?'CONFORME':'NO CONCLUYENTE';
 return {mean,s,error,uc,U,ratio,decision:piston&&s>randomLimit?'NO CONFORME':decision,volumes};
}
