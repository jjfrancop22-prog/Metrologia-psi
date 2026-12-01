import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
const root=process.cwd();
const names=['VITE_FIREBASE_API_KEY','VITE_FIREBASE_AUTH_DOMAIN','VITE_FIREBASE_PROJECT_ID','VITE_FIREBASE_STORAGE_BUCKET','VITE_FIREBASE_MESSAGING_SENDER_ID','VITE_FIREBASE_APP_ID'];
const target=path.join(root,'.env');
const shared=path.join(os.homedir(),'.config','lab-psi','erp-metrologico','.env');
function parse(file){try{const s=fs.readFileSync(file,'utf8');const o={};for(const line of s.split(/\r?\n/)){const m=line.match(/^\s*(VITE_FIREBASE_[A-Z_]+)\s*=\s*(.*?)\s*$/);if(m)o[m[1]]=m[2].replace(/^['"]|['"]$/g,'');}return o;}catch{return {};}}
function valid(o){return names.every(k=>o[k]&&o[k].trim()&&!/^(your|replace|example|xxx|placeholder)/i.test(o[k]));}
const expected='psi-inventarios2026';
function approved(file){const data=parse(file);return valid(data)&&data.VITE_FIREBASE_PROJECT_ID===expected;}
function saveShared(source){try{if(!approved(source))return;fs.mkdirSync(path.dirname(shared),{recursive:true,mode:0o700});fs.copyFileSync(source,shared);fs.chmodSync(shared,0o600);console.log('Firebase: configuración persistente disponible para futuras versiones.');}catch(e){console.warn('Firebase: no se pudo actualizar la copia persistente:',e.message);}}
if(approved(target)){saveShared(target);console.log('Firebase: configuración existente conservada.');process.exit(0);}
if(approved(shared)){if(fs.existsSync(target))fs.copyFileSync(target,target+'.backup-'+Date.now());fs.copyFileSync(shared,target);fs.chmodSync(target,0o600);console.log('Firebase: configuración recuperada del almacén permanente del Mac.');process.exit(0);}

const home=process.env.HOME || '';
const roots=[path.dirname(root),path.dirname(path.dirname(root)),path.join(home,'Downloads'),path.join(home,'Documents'),path.join(home,'Desktop')];
const candidates=new Set();
function add(dir){if(dir && dir!==root)candidates.add(dir);}
function scan(base,depth){
 if(!base || depth<0)return;
 let entries=[];try{entries=fs.readdirSync(base,{withFileTypes:true});}catch{return;}
 for(const entry of entries){
  if(!entry.isDirectory() || entry.isSymbolicLink() || entry.name.startsWith('.') || ['node_modules','dist','.git','Library','Applications'].includes(entry.name))continue;
  const d=path.join(base,entry.name);
  if(/(?:ERP|METROLOG|ei225|bano|V1\.1\.)/i.test(entry.name)){
    add(d);
    // Support ZIPs extracted inside a wrapper folder.
    if(depth>0)scan(d,depth-1);
  } else if(depth>0 && /^(?:equipos|proyectos|versiones|desarrollo|erp|descargas)$/i.test(entry.name))scan(d,depth-1);
 }
}
for(const base of roots)scan(base,2);
const dirs=[...candidates].sort((a,b)=>{
 const m=d=>{try{return fs.statSync(path.join(d,'.env')).mtimeMs;}catch{return 0;}};
 return m(b)-m(a);
});
const source=dirs.find(d=>{const v=parse(path.join(d,'.env'));return valid(v)&&v.VITE_FIREBASE_PROJECT_ID===expected;});
if(!source){console.error('Firebase: no se encontró .env válido. Abra INICIAR_ERP.command para seleccionar el .env de una versión funcional, o copie el archivo manualmente.');process.exit(1);}
if(fs.existsSync(target)){const backup=path.join(root,'.env.backup-'+Date.now());fs.copyFileSync(target,backup);fs.chmodSync(backup,0o600);}
fs.copyFileSync(path.join(source,'.env'),target);fs.chmodSync(target,0o600);saveShared(target);
console.log('Firebase: configuración válida recuperada de '+path.basename(source)+' (proyecto verificado).');
