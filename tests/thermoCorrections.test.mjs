import assert from 'node:assert/strict';
import {correctionProposal} from '../src/services/thermoCorrections.mjs';
const rows=[['°C',10,.16,.36,'10 10,2 10,04 0,16 0,36 2,00 50,07'],['°C',30,.38,.35,'30 30,4 30,02 0,38 0,35 2,00 50,07'],['%HR',30,-.6,1.2,'30 29,1 29,7 -0,6 1,2 2,00 23,04'],['%HR',60,-2.6,1.3,'60 57,2 59,8 -2,6 1,3 2,00 23,04']].map(([unit,point,error,uncertainty,sourceText])=>({unit,point,error,uncertainty,sourceText}));
const p={certificateNumber:'TEST',date:'2026-12-10',rows};const record={generatedData:{certificateNumber:p.certificateNumber,date:p.date,intervalAnalysis:{thermohygrometer:{reviewed:true,current:p}}}};
assert.deepEqual(correctionProposal(record).map(r=>[r.indication,r.referenceValue,r.correction,r.uncertainty]),[['10.2','10.04','-0.16','0.36'],['30.4','30.02','-0.38','0.35'],['29.1','29.7','0.6','1.2'],['57.2','59.8','2.6','1.3']]);
rows[0].sourceText='10 10 10 0 0 2 50';assert.throws(()=>correctionProposal(record));
console.log('OK: four certificate points and inconsistent row rejection');
