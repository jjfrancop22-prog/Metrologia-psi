import assert from 'node:assert/strict';
import {profileKey,profileFromEquipment} from '../src/services/technicalProfiles.mjs';
assert.equal(profileKey('Quest','SoundPro SP-DL-2-1/1'),profileKey(' QUEST ','SOUNDPRO SP DL 2 1/1'));
assert.notEqual(profileKey('Quest','SP-DL-2-1/1'),profileKey('Quest','SP-DL-2-1/3'));
const p=profileFromEquipment({code:'EI-109',masterProfile:{family:'Acústica'},technical:{brand:'QUEST',model:'SP',serialNumber:'secret',customFields:[{category:'CARACTERÍSTICAS TÉCNICAS',name:'Clase',value:'2'},{category:'CONTROL METROLÓGICO',name:'Corrección',value:'1'}]}});
assert.equal(p.rows.length,1);assert.equal(p.technical.serialNumber,undefined);assert.equal(p.family,'Acústica');console.log('Perfiles: OK');
