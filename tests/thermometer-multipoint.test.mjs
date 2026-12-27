import assert from 'node:assert/strict';
import {parseThermohygrometerCertificate as parse,evaluateThermohygrometerInterval as evaluate} from '../src/services/thermohygrometer.js';
const p=parse({text:'CGC-7086-001-23\nNo. de Serie: 192495963\nFecha de Calibración: 2023-11-22\nResultados de la Calibración\n105 105,4 105,03 0,37 0,15 2,01'});
const c=parse({text:'Certificado Nº. TER-SC-100-2025 PSI\nNúmero de serie: 210861126\nFecha de Calibración del Equipo Bajo Prueba: 16-dic-2025\nRESULTADOS DE CALIBRACIÓN: 100 ºC a 110 ºC\n[ºC] 100,00 100,0 0,00 0,33\n[ºC] 105,00 105,3 -0,30 0,33\n[ºC] 110,02 110,5 -0,47 0,33'});
assert.equal(p.serial,'192495963');assert.equal(c.serial,'210861126');assert.equal(p.rows.length,1);assert.equal(c.rows.length,3);assert.equal(c.rows[2].error,.47);
const e=evaluate(c.rows.map(r=>({...r,emp:1})),c.date,p.rows.map(r=>({...r,date:p.date})),12,24,true);
assert.equal(e.evaluated.filter(r=>r.previous).length,1);assert.equal(e.evaluated[0].drift,null);assert.equal(e.evaluated[2].drift,null);assert.ok(Math.abs(e.evaluated[1].delta-.07)<1e-9);assert.equal(e.recommendationMonths,12);console.log('Termometría multipunto OK',e.evaluated[1].safeMonths);
