import assert from 'node:assert/strict';
import {evaluateMass,parseMassLines,limits,masses} from '../src/services/massWeights.js';
const values=[.999992,2.000022,4.999981,9.999980,19.999961,49.99988,99.99975],u=[.033,.040,.053,.067,.083,.1,.17];
const rows=masses.map((nominal,i)=>({nominal,mass:values[i],uncertainty:u[i],emp:limits.F1[i]}));
const base=evaluateMass(rows,[],NaN);assert.equal(base[6].error,-.25);assert.ok(Math.abs(base[6].useEmp-84)<1e-9);assert.equal(base[6].status,'REVISAR U');assert.equal(base[0].driftPerMonth,null);assert.equal(base[6].safeMonths,null);assert.equal(evaluateMass(rows,[{nominal:1,error:0}],12)[0].deltaError,.008);assert.equal(parseMassLines(['19.7 / 44.7 1 - 7.95 0.999992 ± 0.033'])[0].mass,.999992);console.log('Pesas: OK');
