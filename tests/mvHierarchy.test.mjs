import assert from 'node:assert/strict';import {mvHierarchy} from '../src/services/mvLots.mjs';
const r=(code,lot)=>({id:code,code,technical:{customFields:[{name:'Lote fabricante',value:lot}]}});const [g]=mvHierarchy([r('MV-22','0919'),r('MV-22A','0919'),r('MV-22A-1','0919'),r('MV-22A-2','0920'),r('MV-22A-3',''),r('MV-22A-4','')]);assert.equal(g.base.code,'MV-22');const a=g.groups.get('A');assert.equal(a.base.code,'MV-22A');assert.equal(a.lots.size,4);assert.equal(a.lots.get('0919').units.length,1);assert.equal(a.lots.get('0920').units[0].code,'MV-22A-2');console.log('Jerarquía y separación de lotes: OK');
const {mvCodeParts,mvUnitCode,mvNextNumber}=await import('../src/services/mvLots.mjs');
assert.equal(mvUnitCode('MV-14','',1),'MV-14-1');
assert.equal(mvUnitCode('MV-14','A',5),'MV-14A-5');
assert.deepEqual(mvCodeParts('MV-14-1'),{master:'MV-14',lot:'',unit:'1'});
const records=[r('MV-14',''),r('MV-14-1','17'),r('MV-14-5','18'),r('MV-14A',''),r('MV-14A-9','17')];
const [h]=mvHierarchy(records);assert.equal(h.groups.get('').base.code,'MV-14');assert.equal(h.groups.get('').lots.size,2);assert.equal(h.groups.get('A').lots.size,1);assert.equal(mvNextNumber(records,'MV-14',''),6);assert.equal(mvNextNumber(records,'MV-14','A'),10);console.log('Códigos sin literal y coexistencia: OK');
