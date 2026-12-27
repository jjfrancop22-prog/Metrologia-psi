import assert from 'node:assert/strict';
import {mvValidate,isMV,mvField} from '../src/services/volumetricProfile.mjs';
const v={code:'MV-001',family:'MATRAZ',capacity:'100',min:'',tolerance:'0.1',source:'Ficha aprobada',months:'12'};
assert.doesNotThrow(()=>mvValidate(v));assert.doesNotThrow(()=>mvValidate({...v,months:''}));assert.throws(()=>mvValidate({...v,source:''}));assert.throws(()=>mvValidate({...v,family:'MICRO_VARIABLE'}));assert.throws(()=>mvValidate({...v,months:'0'}));assert.equal(isMV({code:'MV-003'}),true);assert.equal(isMV({code:'EI-003'}),false);assert.equal(mvField({technical:{customFields:[{name:'Clase',value:'A'}]}},'Clase'),'A');console.log('Volumetría: pruebas OK');
