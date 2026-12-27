import assert from 'node:assert/strict';
import {evaluateParticulateFlow as evaluate} from '../src/services/particulateMaintenance.mjs';
const base={nominal:16.67,tolerance:5,method:'Método aprobado',traceValid:true,readings:[16.52,16.61,16.65]};
assert.equal(evaluate(base).status,'CONFORME');
assert.equal(evaluate({...base,readings:[15,18,16.67]}).status,'NO_CONFORME');
for(const patch of [{traceValid:false},{tolerance:''},{method:''},{readings:['']},{readings:[16.67,'']}])assert.equal(evaluate({...base,...patch}).status,'');
assert.equal(evaluate({...base,nominal:20,tolerance:5,readings:[19,21]}).status,'CONFORME');
console.log('Particulate maintenance: OK');
