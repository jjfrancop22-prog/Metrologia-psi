import assert from 'node:assert/strict';
import {materialCode,needsCode,canRecode} from '../src/services/traceability.mjs';
assert.equal(materialCode('MRC',1),'MRC-001');assert.equal(materialCode('ESTANDAR',2),'EA-002');assert.equal(materialCode('MRI',1),'MRI-001');
assert.equal(needsCode({id:'MR-00001',draft:true,decision:'PENDIENTE'},'MRC'),true);
assert.equal(needsCode({id:'MR-00001',code:'MRC-001',draft:true,decision:'PENDIENTE'},'MRC'),false);
assert.equal(canRecode({id:'MR-00001',signedPath:'signed'}),false);
console.log('6 pruebas de codificación OK');
