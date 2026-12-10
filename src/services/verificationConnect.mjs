export function splitPoints(value){return [...new Set(String(value||'').split(/;|\n|\s+y\s+|,\s+/i).map(x=>x.trim()).filter(Boolean))];}
export function numericPoint(value){const m=String(value||'').trim().match(/^([+-]?\d+(?:[.,]\d+)?)\s*(?:°C)?$/i);return m?Number(m[1].replace(',','.')):null;}
export function symmetricLimit(value){const m=String(value||'').trim().match(/^±\s*(\d+(?:[.,]\d+)?)\s*(?:°C)?$/i);return m?Number(m[1].replace(',','.')):null;}
export function proposal(row){const points=splitPoints(row.points);return {points,criterion:row.criterion||row.emp||'',strategy:points.length===1?'FIJO':'DEFINIDOS'};}
