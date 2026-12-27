// PEC Ed14: Tanaka/CIPM simplificado; proposed corrected glass model, not released.
const ok=x=>x!==''&&x!=null&&Number.isFinite(+x);
export function gravimetricFactor({water,air,rh,pressure,gamma,piston=false,min,max,waterResidual=0,airResidual=0}){
 if(![water,air,rh,pressure].every(ok))return {error:'Faltan temperatura del agua, aire, humedad o presión'};
 if(!piston&&(!ok(gamma)||+gamma<0))return {error:'Identifique el material y su coeficiente cúbico'};
 const t=+water,a=+air,h=+rh,p=+pressure;
 if(t<0||t>40||a<18||a>27||h<35||h>=80||p<940||p>1080)return {error:'Fuera del dominio del modelo Tanaka / CIPM simplificado'};
 const warnings=[];
 if(![min,max].every(ok))warnings.push('Faltan temperaturas mínima y máxima');
 else {if(+min>+max)warnings.push('Temperaturas mínima y máxima invertidas');}
 const rw=waterResidual+.999974950*(1-(t-3.983035)**2*(t+301.797)/(522528.9*(t+69.34881)));
 const ra=airResidual+(0.34848*p-0.009*h*Math.exp(0.061*a))/(1000*(a+273.15));
 const z=(1-ra/8)/(rw-ra)*(piston?1:1-(+gamma)*(t-20));
 return {z,rw,ra,warnings};
}
export function pecDecision(error,emp){return Math.abs(error)<=emp?'CONFORME':'NO CONFORME'}

export function scientificDensityEntries(f){return {waterModel:{mode:'STD',value:4.5e-7,k:'',source:'EURAMET cg-19 v4.1 §6.3.3 · Tanaka · residual'},airModel:{mode:'STD',value:f?.ra?f.ra*2.4e-4:'',k:'',source:'EURAMET cg-18 A1.1 / cg-19 §6.3.4 · CIPM simplificado · residual'}};}

// Independent previews: no unrelated environmental readings required.
export function densityOnly(env,kind){const {water,air,rh,pressure}=env;if(kind==='water'){if(!ok(water)||+water<0||+water>40)return null;const t=+water;return .999974950*(1-(t-3.983035)**2*(t+301.797)/(522528.9*(t+69.34881)));}if(![air,rh,pressure].every(ok)||+air<18||+air>27||+rh<35||+rh>=80||+pressure<940||+pressure>1080)return null;return (0.34848*pressure-0.009*rh*Math.exp(0.061*air))/(1000*(+air+273.15));}
export function densityPreviewOnly(env,entries,kind){const rho=densityOnly(env,kind);if(rho===null)return {rho,u:null};const ids=kind==='water'?['water']:['air','rh','pressure'];const terms=ids.map(id=>{const e=entries[id]||{},d=e.mode==='U'?+e.k:e.mode==='RECT'?Math.sqrt(3):e.mode==='STD'?1:0;if(!ok(e.value)||+e.value<0||!(d>0)||!e.source?.trim())return NaN;const x=+env[id],h=1e-4,a=densityOnly({...env,[id]:x+h},kind),b=densityOnly({...env,[id]:x-h},kind);return (a!==null&&b!==null?(a-b)/(2*h):a!==null?(a-rho)/h:b!==null?(rho-b)/h:NaN)*+e.value/d;});return {rho,u:terms.every(Number.isFinite)?Math.hypot(kind==='water'?4.5e-7:rho*2.4e-4,...terms):null};}
