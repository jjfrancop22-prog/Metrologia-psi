export const mvFamilies={MATRAZ:['Matraz aforado','ISO 1042','IN / TC'],PIPETA:['Pipeta volumétrica','ISO 648','EX / TD'],GRADUADA:['Pipeta graduada','ISO 835','EX / TD'],BURETA:['Bureta','ISO 385','EX / TD'],PROBETA:['Probeta','ISO 4788','IN / TC'],MICRO_FIJA:['Micropipeta fija','ISO 8655-2','EX / TD'],MICRO_VARIABLE:['Micropipeta variable','ISO 8655-2','EX / TD'],DISPENSADOR:['Dispensador','ISO 8655-5','EX / TD'],DILUIDOR:['Diluidor','ISO 8655 (parte aplicable)','EX / TD']};
export const isMV=e=>e?.masterProfile?.type==='VOLUMETRICO'||/^MV(?=[\s/\-\d])/i.test(e?.code||'');
export const mvField=(e,name)=>e?.technical?.customFields?.find(x=>x.name===name)?.value||'';
export function mvValidate(v){if(!/^MV[- ]?\d+[A-Z0-9-]*$/i.test(v.code))throw Error('Utilice un código MV identificable.');if(!mvFamilies[v.family])throw Error('Seleccione familia.');if(!(Number(v.capacity)>0))throw Error('Capacidad nominal positiva requerida.');if(v.min!==''&&(!(Number(v.min)>0)||Number(v.min)>Number(v.capacity)))throw Error('Rango mínimo inválido.');if(v.family==='MICRO_VARIABLE'&&(!(Number(v.min)>0)||Number(v.min)>=Number(v.capacity)))throw Error('Indique rango variable válido.');if(v.tolerance!==''&&(!(Number(v.tolerance)>0)||!v.source.trim()))throw Error('EMP positivo y fuente técnica requeridos.');if(String(v.months??'').trim()!==''&&(!Number.isInteger(Number(v.months))||Number(v.months)<1))throw Error('Intervalo referencial inválido.');}

export const mvPiston=f=>/^(MICRO|DISPENSADOR|DILUIDOR)/.test(f||'');
export const mvDirect=e=>mvPiston(mvField(e,'Familia volumétrica'))&&/^MV-?\d+[A-Z]*$/i.test(e.code||'')&&mvField(e,'Modalidad volumétrica')==='Individual';

// Same structural convention as the volumetric hierarchy; never infer piston references from a bare code.
export function mvReference(e){return isMV(e)&&!mvDirect(e)&&!mvPiston(mvField(e,'Familia volumétrica'))&&/^(MV-?\d+)[A-Z]*$/i.test(String(e.code||'').trim())&&!!mvField(e,'Familia volumétrica');}
export const physicalEquipment=e=>e?.activeRecord!==false&&!mvReference(e);
export function mvReferenceFor(e,records){if(!isMV(e)||mvReference(e)||mvDirect(e))return null;const m=String(e.code||'').match(/^(MV-?\d+[A-Z]*)-\d+$/i);return m?records.find(r=>r.activeRecord!==false&&mvReference(r)&&r.code.toUpperCase()===m[1].toUpperCase())||null:null;}
