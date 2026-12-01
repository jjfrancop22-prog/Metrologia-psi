import fs from 'node:fs';
const keys=['VITE_FIREBASE_API_KEY','VITE_FIREBASE_AUTH_DOMAIN','VITE_FIREBASE_PROJECT_ID','VITE_FIREBASE_STORAGE_BUCKET','VITE_FIREBASE_MESSAGING_SENDER_ID','VITE_FIREBASE_APP_ID'];
if(fs.existsSync('.env')) for(const line of fs.readFileSync('.env','utf8').split(/\r?\n/)) {
 const m=line.match(/^\s*(VITE_FIREBASE_[A-Z_]+)\s*=\s*(.*?)\s*$/);
 if(m && !process.env[m[1]]) process.env[m[1]]=m[2].replace(/^['"]|['"]$/g,'');
}
const missing=keys.filter(k=>!process.env[k] || /^(undefined|null|replace_me|your_value)$/i.test(process.env[k]));
if(missing.length){console.error('ERROR: faltan parámetros Firebase: '+missing.join(', '));process.exit(1);}
if(process.env.VITE_FIREBASE_PROJECT_ID!=='psi-inventarios2026'){console.error('ERROR: proyecto Firebase distinto del esperado.');process.exit(1);}
console.log('Firebase: 6 parámetros presentes y proyecto verificado.');
