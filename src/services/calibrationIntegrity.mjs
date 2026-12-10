// Firestore maps have no guaranteed key order. Arrays retain their order.
export function canonical(value){
 if(value===null||typeof value!=='object')return value;
 if(typeof value.toJSON==='function')return canonical(value.toJSON());
 if(Array.isArray(value))return value.map(canonical);
 return Object.fromEntries(Object.keys(value).sort().map(k=>[k,canonical(value[k])]));
}
export function sameCalibration(a,b){
 const fields=['generatedData','signature','revision','equipmentId','equipmentCode','equipmentName','scopeKey','category','issueDate','expiryDate','fileName','storageMode','chunkCount','url','externalUrl'];
 return JSON.stringify(canonical(fields.map(k=>a[k]??null)))===JSON.stringify(canonical(fields.map(k=>b[k]??null)));
}
