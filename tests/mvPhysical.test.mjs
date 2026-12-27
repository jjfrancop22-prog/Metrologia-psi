import assert from 'node:assert/strict';
import {mvReference,physicalEquipment,mvReferenceFor} from '../src/services/volumetricProfile.mjs';
const row=(code,family='PIPETA',mode='PENDIENTE')=>({code,masterProfile:{type:'VOLUMETRICO'},technical:{customFields:[{name:'Familia volumétrica',value:family},{name:'Modalidad volumétrica',value:mode}]}});
const base=row('MV-01A'), unit=row('MV-01A-1'), piston=row('MV-94','MICRO_VARIABLE','Individual');
assert(mvReference(base));assert(!physicalEquipment(base));assert(physicalEquipment(unit));assert(physicalEquipment(piston));assert.equal(mvReferenceFor(unit,[base]),base);assert.equal(mvReferenceFor(piston,[base]),null);assert(physicalEquipment({code:'EI-337'}));assert(physicalEquipment({code:'MV-123'}));console.log('Jerarquía física: OK');
