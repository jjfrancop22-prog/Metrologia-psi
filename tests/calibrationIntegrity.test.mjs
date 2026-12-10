import assert from 'node:assert/strict';
import {sameCalibration} from '../src/services/calibrationIntegrity.mjs';
const a={generatedData:{rows:[{a:1,b:2}],date:'2026-07-29'},revision:'01'};
assert(sameCalibration(a,{revision:'01',generatedData:{date:'2026-07-29',rows:[{b:2,a:1}]}}));
assert(!sameCalibration(a,{...a,generatedData:{...a.generatedData,rows:[{a:2,b:2}]}}));
assert(!sameCalibration(a,{...a,revision:'02'}));
assert(sameCalibration(a,{...a,updatedAt:123}));
assert(!sameCalibration(a,{...a,issueDate:'2026-08-01'}));
console.log('5 integrity checks passed');
