export function accessMode(path,search=''){
 const p=path.replace(/\/+$/,'')||'/';const q=new URLSearchParams(search);
 if(q.get('sgcConnect')==='1'||(q.get('status')==='1'&&q.get('equipment')))return 'other';
 if(p==='/servicios-externos'&&q.has('pg0415'))return 'document';
 if(p==='/campo'||q.get('campo')==='1')return 'field';
 if(p==='/servicios-externos')return 'service';
 return 'admin';
}
