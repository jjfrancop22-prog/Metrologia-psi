export const categories={EI:'Equipos',MV:'Material volumétrico',PF:'Patrones físicos',OTHER:'Por clasificar'};
export function category(e){return /^(EI|MV|PF)(?=[\s/\-\d])/i.exec(String(e.code||'').trim())?.[1].toUpperCase()||'OTHER';}
export function availability(e,tasks=[],movements=[],today=new Date().toISOString().slice(0,10)){
 const result=(state,reason)=>({state,reason});
 if(e.status==='BAJA')return result('Baja','Retirado del inventario activo');
 if(e.status==='FUERA DE SERVICIO')return result('No habilitado','Fuera de servicio');
 if(e.status==='EN MANTENIMIENTO')return result('Mantenimiento','Intervención en curso');
 const controls=tasks.filter(t=>t.type!=='MAINTENANCE');
 for(const t of controls){const r=String(t.evidence?.generatedData?.result||t.evidence?.generatedData?.decision||t.controlResult||'').toUpperCase().replaceAll('_',' ');if(/NO CONFORME|NO APTO|RECHAZ|FUERA/.test(r)||t.status==='VENCIDA')return result('No habilitado',`${t.type} ${t.methodName||''}: ${t.status==='VENCIDA'?'vencida':r}`);}
 if(movements.some(m=>m.equipmentId===e.id&&m.status==='RETORNO_PENDIENTE'))return result('Pendiente','Retorno pendiente de revisión');
 if(!['ACTIVO','RESTRINGIDO'].includes(e.status))return result('Pendiente','Estado operativo no confirmado');
 if(e.metrologicalControlRequired!==false&&!controls.length)return result('Pendiente','Control metrológico sin configurar');
 for(const t of controls){const r=String(t.evidence?.generatedData?.result||t.evidence?.generatedData?.decision||t.controlResult||'').toUpperCase();if(!t.evidence||!t.lastDate||t.lastDate>today||!t.dueDate||t.dueDate<today||!['CONFORME','APTO','SATISFACTORIO','ACEPTADO','CONFORME CON CORRECCIÓN OBLIGATORIA','CONFORME CON CORRECCION OBLIGATORIA'].includes(r))return result('Pendiente',`${t.type} ${t.methodName||''}: evidencia, decisión o vigencia por confirmar`);}
 if(e.status==='RESTRINGIDO'||e.useRestrictions)return result('Restringido',e.useRestrictions||'Restricción registrada');
 if(movements.some(m=>m.equipmentId===e.id&&m.status==='EN_CAMPO'))return result('En uso','Asignado a campo');
 return result('Disponible','Estado activo y controles aplicables comprobados');
}
export function inventoryIssues(e,duplicates,today){const a=[];if(!e.code||duplicates.has(String(e.code||'').toUpperCase().replace(/[\s/\-]/g,'')))a.push('Código ausente o duplicado');if(!e.location)a.push('Sin área');if(!e.name)a.push('Sin descripción');if(!e.technical?.acquisitionDate)a.push('Sin fecha de ingreso');else if(e.technical.acquisitionDate>today)a.push('Fecha futura');if(category(e)==='EI'&&!e.technical?.serialNumber)a.push('Serie no registrada');if(['MV','PF'].includes(category(e))&&!e.metrologicalCharacteristics?.some(x=>x.workingRange))a.push('Sin capacidad/rango');if(category(e)==='OTHER')a.push('Clasificación pendiente');return a;}
