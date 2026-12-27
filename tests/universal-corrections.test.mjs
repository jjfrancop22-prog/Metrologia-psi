import assert from 'node:assert/strict';
import {universalCorrectionProposal as propose} from '../src/services/thermoCorrections.mjs';
import {parseThermohygrometerCertificate as parse} from '../src/services/thermohygrometer.js';
const current=parse({text:'Certificado Nº. TER-SC-100-2025 PSI\nNúmero de serie: 210861126\nFecha de Calibración del Equipo Bajo Prueba: 16-dic-2025\nRESULTADOS DE CALIBRACIÓN: 100 ºC a 110 ºC\n[ºC] 100,00 100,0 0,00 0,33\n[ºC] 105,00 105,3 -0,30 0,33\n[ºC] 110,02 110,5 -0,47 0,33'});
const rows=propose({generatedData:{certificateNumber:current.certificateNumber,date:current.date,intervalAnalysis:{thermohygrometer:{current,reviewed:false}}}});
assert.equal(rows.length,3);assert.equal(rows[0].indication,'100');assert.equal(rows[0].correction,'0');assert.equal(rows[2].correction,'-0.47');assert.equal(rows[2].referenceValue,'110.02');
const fallback=propose({generatedData:{certificateNumber:'X',date:'2026-01-01',intervalAnalysis:{rows:[{point:94,unit:'dB',error:0,uncertainty:0.2}]}}});assert.equal(fallback[0].indication,'');assert.equal(fallback[0].correction,'0');console.log('Universal corrections OK');
