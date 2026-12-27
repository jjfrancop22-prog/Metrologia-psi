import assert from 'node:assert/strict';
import {consolidatedBudget,sources} from '../src/services/mvBudget.mjs';
const rows=sources.filter(x=>x[0]!=='evaporation').map(([id],i)=>({id,contribution:(i+1)*1e-6}));
const grouped=consolidatedBudget(rows,{water:1e-6,air:2e-6});
assert.equal(grouped.length,6);assert.ok(Math.abs(Math.hypot(...grouped.map(r=>r.contribution))-Math.hypot(...rows.map(r=>r.contribution)))<1e-18);
rows.find(r=>r.id==='pressure').contribution=null;assert.equal(consolidatedBudget(rows,{}).find(r=>r.id==='airModel').contribution,null);
console.log('Consolidación sin duplicación y propagación de pendientes: OK');
