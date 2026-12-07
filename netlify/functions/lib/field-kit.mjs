// Firestore maps do not guarantee property order. Preserve array order and all values.
const canonical=v=>Array.isArray(v)?v.map(canonical):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,canonical(v[k])])):v;
export const sameKit=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&JSON.stringify(canonical(a))===JSON.stringify(canonical(b));
