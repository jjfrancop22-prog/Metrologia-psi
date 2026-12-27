import assert from 'node:assert/strict';
import {regressionFromLevels} from '../src/services/uvCalibration.js';
import {curveDiagnostics} from '../src/services/curveDiagnostics.mjs';
const reg=regressionFromLevels([{level:1,r1:1,r2:2,r3:3},{level:2,r1:3,r2:4,r3:5},{level:3,r1:5,r2:6,r3:7}]);
const d=curveDiagnostics(reg);assert.equal(d.pure,6);assert.equal(d.dfPure,6);assert.equal(d.dfLack,1);assert.ok(Math.abs(d.f)<1e-10);assert.ok(d.r>0);assert.equal(curveDiagnostics({valid:false}),null);console.log('Diagnóstico de curva: OK');
