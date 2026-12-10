export function requiresFormalRelease(service, impact){
 const s=String(service||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 return /correctivo|reparacion/.test(s)||impact==='SI';
}
export function pendingRelease(e,id,reason,user,date,type='RETORNO_SERVICIO'){
 return {equipmentId:id,equipmentCode:e.code||'',equipmentName:e.name||'',date,type,title:'PG0413 V03 · '+reason,responsible:e.responsible||'',result:'PENDIENTE',notes:'Verificar requisitos específicos antes de autorizar.',source:'SMART_RELEASE',requiresFollowUp:true,createdBy:user.uid,createdByEmail:user.email||'',release644:{applicable:true,reason,decision:'PENDIENTE',checkType:'',evidenceRef:'',releasedBy:'',standardClause:'6.4.4'}};
}
