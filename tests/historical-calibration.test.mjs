import assert from 'node:assert/strict';
import fs from 'node:fs';
const src=fs.readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
const fn=src.slice(src.indexOf('function historicalCalibrationKind('),src.indexOf('function historicalCalibrationButtons('));
const kind=new Function(fn+';return historicalCalibrationKind')();
const doc=x=>({category:'CALIBRACION_INTERNA',generatedData:{date:'2026-01-01',result:'CONFORME',...x}});
for(const [x,k] of [[{profile:'CONDUCTIVITY',rows:[{readings:[1]}]},'CO'],[{profile:'OD',resultSummary:{},budgetRows:[]},'OD'],[{profile:'PH_CURVE',rows:[{}]},'PH'],[{profile:'UV_VISIBLE_CURVE',standard:{},analysis:{details:[{}]},uncertainty:[]},'UV'],[{profile:'TURBIDIMETER',stock:{},analysis:{rows:[{}],reg:{}}},'TURB'],[{profile:'CAPTADOR_MP',cpqAnalysis:{},equipmentReadings:[]},'MP'],[{reference:'x',criterion:'x',rows:[{reference:1,read1:1}]},'GENERAL']])assert.equal(kind(doc(x)),k);
assert.equal(kind(doc({pdfOriginal:true,profile:'PH_CURVE',rows:[{}]})),'');assert.equal(kind(doc({profile:'OD'})),'');assert.equal(kind({category:'OTRO',generatedData:{}}),'');
console.log('Historical routing checks passed');
