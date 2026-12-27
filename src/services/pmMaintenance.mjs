export function pmMaintenanceTemplate(e={}) {
 const code=String(e.code||'').trim().toUpperCase();
 const name=String(e.name||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 if(!/^EI[-/]0?330$/.test(code)&&!(/medidor|monitor/.test(name)&&/pm\s*10/.test(name)&&/pm\s*2[.,]?5/.test(name)))return null;
 return {id:'psi-pm-punctual-care',name:'Medidor puntual PM10 / PM2.5 · ELISA',family:'Material particulado / Calidad de aire',active:true,pmCare:true,documentCode:'PSI-PG0416',documentVersion:'04',objectiveHint:'limpieza y conservación física del medidor, sin intervenir el sensor óptico ni modificar ajustes',materials:[],activities:['Limpiar carcasa y pantalla con paño suave','Inspeccionar y limpiar externamente las entradas y salidas de aire sin introducir objetos ni líquidos','Revisar integridad de carcasa, conexiones y alimentación','Retirar polvo superficial de zonas accesibles según instrucciones del fabricante'].map(task=>({task,required:true})),functionalChecks:['Encendido y pantalla operativos','Visualización de PM10 y PM2.5 sin mensajes de falla'].map(check=>({check,required:true})),controlChecks:[],photoPolicy:{enabled:true,beforeMax:2,afterMax:2}};
}
