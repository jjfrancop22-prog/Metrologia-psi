import assert from 'node:assert/strict';
import {sgcFamilies,familyForKey} from '../src/services/familyProfile.mjs';
assert.equal(sgcFamilies.length,18);assert.equal(new Set(sgcFamilies).size,18);
for(const [key,index] of [['BALANZA_EI189',10],['MUFLA_EI328',11],['AUTOCLAVE_GENERAL',12],['DIGESTOR',13],['MEDIDOR_FLUJO_TETRACAL',14],['PURIFICADOR',15],['SORBONA_GASES',16],['REFRIGERADOR',17],['DENSITOMETRO_MCFARLAND_DEN1',12],['PHMETRO',0]])assert.equal(familyForKey(key),sgcFamilies[index]);
assert.equal(familyForKey('','Bomba de muestreo Gilian'),sgcFamilies[14]);assert.equal(familyForKey('','desconocido'),'');console.log('14 comprobaciones catálogo fijo OK');
