export const sgcPages = Object.freeze({"inventory": "availability", "field": "fieldLegacy", "external": "externalService", "maintenance": "maintenanceProgram", "incidents": "alerts", "release": "history"});
export function sgcPage(search){const key=new URLSearchParams(search).get("sgcModule");return Object.hasOwn(sgcPages,key)?sgcPages[key]:null;}
