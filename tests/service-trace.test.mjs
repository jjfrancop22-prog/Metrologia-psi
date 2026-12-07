import assert from 'node:assert/strict';
import {webcrypto} from 'node:crypto';
import {makeTrace,verifyTrace,sha256} from '../src/services/serviceTrace.js';
if(!globalThis.crypto)globalThis.crypto=webcrypto;
const m={status:'CERRADO',createdBy:'a',returnedBy:'b',closedBy:'c'};
for(const [key,action,uid] of [['checkoutFei','SERVICE_CHECKOUT','a'],['returnFei','SERVICE_RETURN','b'],['closeFei','SERVICE_CLOSE','c']]){const serialized=JSON.stringify({id:'x',action,uid});m[key]={serialized,hash:await sha256(serialized)}}
m.documentTrace=await makeTrace('x',m);assert.equal((await verifyTrace('x',m)).ok,true);assert.equal((await verifyTrace('x',{...m,status:'BLOQUEADO'})).ok,false);assert.equal((await verifyTrace('x',{...m,closeFei:{...m.closeFei,serialized:'{}'}})).ok,false);assert.equal((await verifyTrace('x',{})).ok,false);console.log('4 pruebas de trazabilidad correctas');
