import assert from 'node:assert/strict';
import {mvIndividualRole} from '../src/services/mvLots.mjs';
assert.equal(mvIndividualRole('Verificación interna',false,false),'VER · Individual');
assert.equal(mvIndividualRole('Individual',false,false),'Control pendiente');
assert.equal(mvIndividualRole('Individual',true,false),'CAL · Individual');
assert.equal(mvIndividualRole('Individual',true,true),'CAL + VER · Individual');
console.log('MV sync: 4 casos OK');
