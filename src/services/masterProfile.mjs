export const equipmentTypes={MEDICION:'Equipo de medición',AUXILIAR:'Equipo auxiliar',PATRON:'Patrón físico',VOLUMETRICO:'Material volumétrico',OTRO:'Otro equipamiento'};
export function initialStatus(condition){return condition==='EXISTENTE'?'ACTIVO':condition==='NUEVO'||condition==='FUERA_SERVICIO'?'FUERA DE SERVICIO':'';}
export function suggestedType(code){const p=/^(EI|MV|PF)(?=[\s/\-\d])/i.exec(String(code||'').trim())?.[1]?.toUpperCase();return p==='MV'?'VOLUMETRICO':p==='PF'?'PATRON':'';}
export function normalizeMasterProfile(p={}){return {type:Object.hasOwn(equipmentTypes,p.type)?p.type:'',family:String(p.family||'').trim()};}
