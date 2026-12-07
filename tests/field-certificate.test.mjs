import test from 'node:test';import assert from 'node:assert/strict';import {certificate,digest} from '../netlify/functions/lib/field-certificate.mjs';
const data={equipmentCode:'EI-175',activity:'Ruido',components:[{name:'Dosímetro',qty:1}]};const p={id:'abc',action:'FIELD_CHECKOUT',uid:'u',name:'Técnico',position:'Campo',at:'2026-12-07',data};const serialized=JSON.stringify(p);const m={...data,createdBy:'u',checkoutFei:{...p,serialized,hash:digest(serialized)}};
test('huella y datos coinciden',()=>assert.equal(certificate('abc',m).checkout.state,'HUELLA Y DATOS COINCIDEN'));
test('alteración de actividad detectada',()=>assert.equal(certificate('abc',{...m,activity:'Otro'}).checkout.state,'INCONSISTENTE'));
test('firma de ingreso ausente',()=>assert.equal(certificate('abc',m).return.state,'NO REGISTRADA'));
test('identificador incorrecto detectado',()=>assert.equal(certificate('otro',m).checkout.state,'INCONSISTENTE'));
test('no expone UID ni datos de identificación',()=>assert.equal(JSON.stringify(certificate('abc',m)).includes('"uid"'),false));
