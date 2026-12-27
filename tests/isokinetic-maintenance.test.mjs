import assert from 'node:assert/strict';
import {isokineticMaintenanceTemplate as template} from '../src/services/isokineticMaintenance.mjs';
const rows=[1,3,4,5,6,7,8].map(n=>template({code:`EI-200-0${n}`}));
assert.equal(new Set(rows.map(x=>x.id)).size,4);
assert.equal(template({code:'EI/200-06'}).name,rows[4].name);
assert.equal(template({code:'EI-200-2'}),null);
assert.equal(template({code:'EI-201'}),null);
assert.ok(rows.every(x=>x.activities.length&&x.functionalChecks.length&&!x.controlChecks.length));
console.log('EI-200: perfiles OK');
