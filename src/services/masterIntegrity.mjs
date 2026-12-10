const present=v=>String(v??'').trim()!=='';
const positive=v=>Number(v)>0;
export function reviewMaster(d,existing={}){
 const p=d.plans||{},c=p.calibration||{},v=p.verification||{},m=p.maintenance||{},r=d.correctionControl||{},t=d.technical||{},rows=[];
 const add=(tab,title,issues)=>rows.push({tab,title,issues});
 const missing=(obj,fields)=>fields.filter(([k])=>!present(obj[k])).map(([,label])=>label);
 add('ident','Identificación',[...missing(d,[['code','Código'],['name','Nombre'],['location','Ubicación'],['responsible','Responsable'],['intendedUse','Uso previsto']]),...missing(d.masterProfile||{},[['type','Tipo'],['family','Familia']])]);
 add('tech','Ficha técnica',missing(t,[['brand','Marca'],['model','Modelo'],['serialNumber','Serie']]));
 const met=[];const mags=(d.metrologicalCharacteristics||[]).filter(x=>present(x.magnitude));
 if(d.metrologyApplicability==='PENDIENTE')met.push('Confirmar aplicabilidad');
 if(d.metrologyApplicability==='NO'&&!present(d.metrologyApplicabilityReason))met.push('Justificar no aplicabilidad');
 if(d.metrologyApplicability==='SI'){if(!mags.length)met.push('Definir magnitudes');for(const x of mags){const absent=missing(x,[['unit','unidad'],['workingRange','rango de uso']]);if(!present(x.empCriterion)&&!present(x.acceptanceCriterion))absent.push('criterio técnico');if(absent.length)met.push(`${x.magnitude}: ${absent.join(', ')}`);}}
 if(r.applicability==='POR_EVALUAR')met.push('Evaluar correcciones');
 if(r.applicability==='APLICA'){if(!present(r.source))met.push('Fuente de corrección');if(!(r.values||[]).length)met.push('Valores de corrección');}
 if(d.metrologyApplicability==='NO'&&(c.required||v.required))met.push('Revisar coherencia con calibración/verificación');
 add('metro','Metrología',met);
 const cal=[];if(c.required){if(c.modality!=='EXTERNA'){const methods=c.internal?.methods||[];if(methods.length?methods.some(x=>!positive(x.frequencyMonths)):!positive(c.internal?.frequencyMonths))cal.push('Frecuencia interna');}if(c.modality!=='INTERNA'){const pts=c.external?.points||[];if(pts.length?pts.some(x=>!positive(x.frequencyMonths)):!positive(c.external?.frequencyMonths))cal.push('Frecuencia externa');}}add('cal','Calibración',cal);
 const ver=[];if(v.applicability==='PENDIENTE')ver.push('Confirmar aplicabilidad');if(v.applicability==='NO'&&!present(v.applicabilityReason))ver.push('Justificar no aplicabilidad');if(v.required){if(!present(v.acceptanceCriterion))ver.push('Criterio de aceptación');if(v.modality!=='EXTERNA'&&!positive(v.internal?.frequencyMonths))ver.push('Frecuencia interna');if(v.modality!=='INTERNA'&&!positive(v.external?.frequencyMonths))ver.push('Frecuencia externa');if(v.strategy==='FIJO'&&!present(v.fixedPoint))ver.push('Punto fijo');if(v.strategy==='DEFINIDOS'&&!present(v.definedPoints))ver.push('Puntos definidos');}add('ver','Verificación',ver);
 const maint=[];if(m.preventiveRequired&&m.preventiveModality!=='EXTERNO'&&!positive(m.internal?.frequencyMonths))maint.push('Frecuencia preventiva interna');add('maint','Mantenimiento',maint);
 const doc=[];if(!present(d.approval?.documentCode))doc.push('Código documental');if(d.approval?.state==='VIGENTE'&&(!present(d.approval.approvedBy)||!present(d.approval.approvedAt)))doc.push('Datos de aprobación');if(d.approval?.state!=='VIGENTE')doc.push('Revisión documental pendiente');add('state','Control documental',doc);return rows;
}
