import assert from 'node:assert/strict';
import {evaluateThermohygrometerInterval as evaluate,thRow} from '../src/services/thermohygrometer.js';
const points=[4,15,20,25,35,44.5,105,150], errors=[-.062,-.012,-.001,.007,-.038,-.09,-.12,-.11];
const old=[4,15,20,25,35,44.5,104,150].map((p,i)=>({...thRow('T',p),error:[-.048,-.074,-.082,-.05,-.01,-.09,-.05,-.08][i],date:'2025-05-30'}));
const rows=points.map((p,i)=>({...thRow('T',p),error:errors[i],uncertainty:.13,emp:.2}));
const e=evaluate(rows,'2026-05-28',old,12,48,true,true);assert.equal(e.recommendationMonths,23);assert.equal(e.evaluated[6].safeMonths,null);assert.equal(e.evaluated[5].drift,0);assert.equal(e.conformityDecision,'CONFORME');assert.equal(evaluate(rows,'2026-05-28',[],12,48,true,true).evaluated[0].safeMonths,null);console.log('PF09 RTD OK');
