## V1.1.484 — ELISA SMART WORKFLOW
- Seguimiento por etapa, historial desplegable y guardado con salida o continuidad.
- Sin cambios de reglas ni liberación automática.

# Historial técnico consolidado — V1.1.433

## CAMBIOS_V1.1.359.md

# V1.1.359 — EI-317 estufa esterilizadora

Control automático 104 ±1 °C, lectura indicada y datalogger corregido, diferencia máxima 1 °C, identificación y vigencia documental, bloqueo de APTO ante no conformidad o datos incompletos. Conserva los registros históricos y el resto de equipos.


## CAMBIOS_V1.1.373_MUFLA_EI328.md

# V1.1.373 — Nueva familia MUFLA EI-328

- Nueva plantilla de ficha técnica dinámica para MUFLA EI-328 SH-CIENTIFIC SH-FU-5HG3.
- Detección por código EI-328, modelo, serie o nombre de familia.
- Aplicación: materia orgánica a 550 °C; punto prioritario de calibración 550 °C.
- Condiciones ambientales, rango y frecuencias tomados de la ficha PSI PG0404-04.
- Campos de error, corrección, incertidumbre, EMP, decisión y uniformidad/estabilidad.
- No se configura un EMP numérico sin aprobación técnica; no se alteran equipos, programas o certificados existentes.
- En Inventario Maestro, abrir ficha EI-328 y seleccionar «Sugerir campos según equipo» para añadir los campos sin sobrescribir los existentes.


## CAMBIOS_V1.1.376_EI328_ERROR_INDICACION.md

V1.1.376 — Corrección puntual EI-328
- El campo Error actual recibe indicador − referencia (2026: 555,0 − 554,3 = +0,7 °C), no referencia − consigna.
- El antecedente histórico usa también error de indicación.
- Corrección de indicación del certificado conservada (−0,7 °C).
- La vista separa el cálculo de error de indicación (|0,7| + 4,8 = 5,5 °C) del control de temperatura respecto de consigna (|554,3 − 550| + 4,8 = 9,1 °C).
- La tolerancia de ±10 °C debe aplicarse a la magnitud definida por el criterio aprobado; ambas evaluaciones se muestran por separado.
- Sin cambios en otros módulos.


## CAMBIOS_V1.1.377_MANTENIMIENTO_MUFLA.md

V1.1.377: Nueva plantilla PSI-PG0416 de mantenimiento para mufla EI-328, materiales, actividades, comprobaciones y controles condicionales. No altera calibración externa ni certificados. Criterio ±10 °C requiere aprobación vigente.


## CAMBIOS_V1.1.378_DIRECT_Q3.md

V1.1.378: plantillas de ficha técnica dinámica para purificador Direct-Q 3 y familia general. Datos aportados por usuario, sujetos a revisión de manual/variante. Sin cambios en Firebase, programas ni registros.


## CAMBIOS_V1.1.380_PURIFICADOR.md

V1.1.380 - Purificador de agua
- Se simplifican controles del formato de familia a resistividad, aerobios mesófilos y funcionamiento.
- Resistividad >18.2 MΩ·cm y aerobios mesófilos =0 UFC/mL se evalúan automáticamente al ingresar resultados.
- Se permite eliminar filas de control durante ejecución, incluso las predeterminadas.
- Se normalizan plantillas de purificación existentes cargadas desde almacenamiento.
- La evaluación final continúa sujeta a confirmación responsable; no se altera la firma ni el formato documental general.
- Nota técnica: >18.2 MΩ·cm debe revisarse como criterio interno porque 18.2 es valor nominal del fabricante a 25 °C.


## CAMBIOS_V1.1.381_ALERTAS.md

V1.1.381 — Centro de alertas
- Sustituye el código técnico PENDIENTE_FIRMA por la etiqueta legible Pendiente de firma.
- Otros códigos internos se muestran como estado descriptivo, no como código documental.
- Sin cambios en documentos, firmas, Firebase ni reglas de generación de alertas.


## CAMBIOS_V1.1.382_FIRMA_POSTERIOR.md

# V1.1.382 · Firma posterior de verificaciones y calibraciones internas

- En Expediente Digital, menú «···» de informes internos generados, vigentes y sin firma: «Firmar documento P12».
- Ventana de firma con certificado P12/PFX, contraseña y motivo, limitada al Coordinador de Calidad configurado.
- Firma criptográfica del PDF archivado mediante el motor P12 existente; sin regenerar resultados ni alterar fecha de ejecución.
- El PDF original se conserva como revisión histórica; se crea evidencia firmada vigente vinculada al ID de origen.
- Centro de Alertas evalúa documentos vigentes, evitando alertas de originales históricos una vez firmados.
- No se modificaron reglas de Firestore ni registros existentes. El motor local P12 debe estar activo.
- Validación: `node --check src/main.js`. Sin prueba integral de navegador/Firebase.


## CAMBIOS_V1.1.383_CAPTADOR_ELISA.md

V1.1.383: mejoras visuales aisladas para formulario Captador MP EI-332, tabla de 10 lecturas con bordes, paneles ELISA y filas con bordes en PDF. Se conserva lógica metrológica, trazabilidad y firma. El EMP sigue sujeto a aprobación del procedimiento.


## CAMBIOS_V1.1.385_CAPTADOR_TABLAS_AUDITORIA.md

V1.1.385: Presentación de cálculos del captador MP en cuatro tablas auditables con bordes, operaciones y resultados. No se alteraron fórmulas ni el PDF en esta revisión. Validar funcionamiento en entorno Firebase.


## CAMBIOS_V1.1.386_CONGELACION.md

# V1.1.386 — Perfil de congelación para termohigrómetro
- Nuevo selector opcional **Uso exclusivo: temperatura −20 °C a −10 °C** dentro del análisis de control externo.
- Activado: crea exclusivamente puntos −20 °C y −10 °C, con EMP ±1 °C de la política PSI existente; elimina humedad del formulario evaluado.
- Filtra los puntos extraídos del certificado actual y anterior por magnitud y punto exacto; no inventa errores ni incertidumbres.
- Comparación de deriva por punto existente en el motor de termohigrómetro; falta de antecedente comparable no se presenta como deriva calculada.
- Bordes definidos en las tablas del análisis y antecedente.
- El perfil es optativo para no afectar a otros termohigrómetros. Confirmar manualmente que el equipo seleccionado es el de congelación.
- No se modificaron reglas Firebase, firmas ni el motor general de otras familias.
- **Límites de validación:** sintaxis JS comprobada; prueba existente `tests/thermohygrometer.test.mjs` falla en aserción previa (espera 3 filas y obtiene 4); sin prueba integrada de interfaz/Firebase.


## CAMBIOS_V1.1.387_CONGELACION_CORRECCIONES.md

# V1.1.387 — Control exclusivo de congelación

- EMP editable en °C, aplicado a los dos puntos.
- Error actual y U expandida actual visibles y editables por punto.
- Antecedentes separados con Error anterior y U anterior.
- Identidad de certificado anterior: permite código no extraído si no existe identificación en PDF, conservando validación de códigos explícitos diferentes.
- Tabla de resultado exclusiva con ΔError y |deriva| por punto; evita mensaje de humedad ausente en perfil de congelación.
- Se requiere fecha/número del certificado previo cuando hay errores previos; no se inventa deriva.
- Prueba sintáctica JS satisfactoria. Prueba histórica termohigrómetro existente aún falla (4 filas vs 3 esperadas), pendiente de revisar; pruebas integrales Firebase no realizadas.


## CAMBIOS_V1.1.389_EI334.md

V1.1.389: Perfil automático exclusivo EI-334 temperatura 2 a 6 °C (puntos 2 y 6), EMP general editable, lectura filtrada de certificados y comparación por punto. EI-333 conserva puntos -20 y -10 °C. Sin cambios de reglas Firebase. Validar funcionalmente antes de producción.


## CAMBIOS_V1.1.390_INTERVALO_POR_PUNTO.md

V1.1.390: desglose por punto de deriva, tiempo transcurrido, tasa mensual, margen, proyeccion e intervalo individual EI-334/EI-333; EMP configurable aplicado al calculo.


## CAMBIOS_V1.1.391_EI334_UI.md

V1.1.391: EI-334: resumen de certificado y evaluación compactos; campos de error e incertidumbre editables; conservación de deriva e intervalo por punto. EI-333 sin cambios deliberados. Prueba Firebase pendiente.


## CAMBIOS_V1.1.393_TERMOHIGROMETROS_UNIVERSALES.md

V1.1.393: EMP de temperatura y humedad independientes, editables en cabecera para termohigrómetros; se aplican por magnitud a los cálculos por punto. EI-333 y EI-334 conservan sus perfiles exclusivos. Validar en navegador antes de producción.


## CAMBIOS_V1.1.394_HOJA_VIDA.md

# V1.1.394 — Hoja de vida inteligente

- La línea de vida resumida omite exclusivamente los eventos administrativos del grupo CAMBIO.
- Conserva calibraciones, verificaciones, mantenimientos, estados, incidencias y otros eventos técnicos.
- Resumen estadístico con calibraciones, verificaciones, mantenimientos, seguimientos y cantidad de actualizaciones administrativas.
- Los cambios originales siguen en Cronología y auditoría, sin borrado ni modificación de Firebase.
- Se limita el cambio a la presentación de la Hoja de Vida Inteligente.


## CAMBIOS_V1.1.397.md

# V1.1.397 — Presentación compacta de análisis externo
- Se acortaron instrucciones de PG0410/PG0414 y del lector de balanzas.
- Se compactaron espacios, tipografía, campos, avisos y tablas del panel de análisis.
- Se mantiene la memoria de cálculo y la lógica de deriva/intervalo preexistentes, sin cambiar fórmulas ni persistencia.
- No se modificaron reglas Firebase ni módulos ajenos.
- Pendiente de validación funcional en entorno con dependencias instaladas.


## CAMBIOS_V1.1.398.md

# V1.1.398 · Balanzas: presentación universal
- Resultado compacto ELISA para cualquier equipo clasificado como balanza.
- KPIs: intervalo vigente, recomendación, cargas comparables.
- Tabla por carga con errores, U, EMP, deriva y tiempo.
- Memoria de cálculo desplegable por punto; se conservan las funciones originales de evaluación, guardado y Firebase.
- Sin modificación de fórmulas ni reglas de decisión.
- Validación sintáctica de main.js: correcta. Compilación completa no confirmada en este entorno (dependencias no disponibles).


## CAMBIOS_V1.1.399.md

V1.1.399: calibración CR-45 A4, márgenes internos progresivos, ajustes locales, vista previa y prueba sin registrar impresión. Validar físicamente al 100 %.


## CAMBIOS_V1.1.400.md

# V1.1.400 — Nombres de etiquetas QR
- PDF masivo: nombres distribuidos automáticamente en varias líneas y reducción de fuente cuando es necesaria.
- Normalización visual de nombres completamente en mayúsculas; inventario intacto.
- Conserva cuadrícula A4 CR-45, QR y ajustes de impresión anteriores.
- Validación: sintaxis JavaScript. Pendiente compilación y prueba física.


## CAMBIOS_V1.1.401.md

V1.1.401 — Ajuste fino CR-45

Cuadrícula A4 intacta. Escala uniforme por hoja, QR fijo, margen inferior protegido, vigencia elevada y separación de nombres/calibración. Ajustes locales conservados. Requiere prueba física al 100 %.


## CAMBIOS_V1.1.402.md

V1.1.402 — Marco de corte CR-45

Marco negro de 0,15 mm a 1 mm del perímetro de cada celda de 42 × 33 mm. QR hasta 10 % mayor, limitado por el marco; columna de texto y calibración previa intactas. Marco presente también en la hoja de prueba. Validar impresión física al 100 %.


## CAMBIOS_V1.1.403.md

V1.1.403 — Marco compacto redondeado CR-45

QR hasta 20 % mayor respecto a V1.1.402, limitado por espacio disponible. Marco ajustado al contenido con radio 2 mm y trazo 0,15 mm. Cuadrícula y posiciones de texto conservadas. Validar impresión física.


## CAMBIOS_V1.1.404.md

V1.1.404 — Contorno esmeralda CR-45

Marco #70AD98 de 0,12 mm, radio de 2 mm. Última columna desplazada hasta 2,5 mm a la izquierda dentro de su celda, con QR y texto intactos. Protección derecha mínima de 3,5 mm o aviso para ajustar configuración. Primeras cuatro columnas sin cambios de posición. Validar impresión física.


## CAMBIOS_V1.1.405.md

V1.1.405 — Protección izquierda CR-45

Primera columna: desplazamiento de hasta 2,5 mm hacia la derecha, limitado por el espacio disponible en su celda. Protección izquierda mínima de 3,5 mm o aviso. QR, texto y marco se desplazan juntos; las demás columnas permanecen intactas. Validar impresión física.


## CAMBIOS_V1.1.406.md

Portal QR: pestañas Estado, Ficha técnica e Historial; PDF de consulta generado localmente, no original firmado. Publicación desde el botón existente de actualizar QR en Inventario Maestro. Historial resumido (hasta 150 eventos) sin identificadores, notas privadas ni archivos originales. Desplegar firestore.rules antes de publicar. No se modifican las URL QR existentes. La actualización histórica requiere republicar el QR tras cambios; no es sincronización automática integral. 


## CAMBIOS_V1.1.407.md

# V1.1.407 — QR ELISA automático
- Al iniciar sesión se reconcilian los equipos; posteriormente se publican los equipos afectados por cambios confirmados en inventario, expediente, programa e historial manual. Se agrupan cambios y se reintentan errores de publicación.
- Se evita escribir una publicación derivada idéntica; se muestra fecha de última publicación. No se cambian enlaces QR ni reglas respecto de V1.1.406.
- Requiere una sesión ERP autenticada activa; no es un proceso de servidor. Los cambios realizados fuera del ERP se reconcilian al iniciar sesión. Las lecturas iniciales adicionales consumen cuota Firestore.
- Mantener Actualizar QR como respaldo. Verificar en Firebase real antes de producción. PDF de consulta, no originales firmados. Historial público conserva límite de 150 eventos.


## CAMBIOS_V1.1.408.md

Sincronización QR: diagnóstico en Inventario Maestro, reintento de fuentes y publicación, identificación por ID real de Firestore, reconciliación de todos los equipos y esquema público 9. No cambia las URL de etiquetas. Publicar firestore.rules del proyecto antes de probar; reglas antiguas pueden rechazar publicTechnical/publicHistory. Los PDF siguen siendo copias de consulta. Prueba real de Firebase pendiente.


## CAMBIOS_V1.1.409.md

# V1.1.409 — QR ELISA originales y diagnóstico
- Ficha maestra vigente firmada: se consulta el archivo original del expediente, no se genera un sustituto.
- Historial: referencias y botones individuales para documentos archivados de calibración, verificación y mantenimiento. Los eventos sin evidencia se identifican.
- Los originales requieren autenticación LAB-PSI; no se abren las colecciones privadas al público. Se mantienen las reglas 408.
- Reconciliación transaccional de campos públicos antiguos no admitidos; se preservan los campos admitidos y se bloquean conflictos de identidad.
- Diagnóstico desplegable sin límite de tres incidencias.
- Validación local de sintaxis; pendiente prueba de Firebase y Safari reales.


## CAMBIOS_V1.1.410.md

# V1.1.410 — Disponibilidad 6.4.1
Vista derivada del inventario maestro, categorías por prefijo EI/MV/PF y registros por clasificar. PDF PG0401-04 por categoría completa y CSV filtrado. No modifica registros ni reglas Firebase. Estado conservador orientativo; revisar decisiones y cobertura. No incluye archivo central, QR documental, matriz por método ni integración SGC; quedan para siguiente etapa. No se importan listados históricos. Fecha de baja se muestra solo si existe explícitamente. Inicio: npm ci && npm run dev. Reglas existentes sin cambios.


## CAMBIOS_V1.1.412.md

# V1.1.412 — ELISA SMART EXTERNAL SERVICE (piloto)
Dos accesos QR: /campo (existente) y /servicios-externos. Nuevas colecciones externalServiceMovements y equipmentMovementLocks. Publicar reglas en psi-inventarios2026 antes de probar. No activar como control oficial sin validar. Cierre por Calidad con referencia técnica; no modifica aptitud. PDF preliminar sin firma ni archivo. Escaneo mediante lector que introduce texto o pegado de enlace, no cámara integrada. Un equipo por registro. No migración de movimientos antiguos. Clientes antiguos pueden omitir bloqueo; actualizar todos. Bloqueo solo en flujos de movimientos, no en todos los módulos. Prueba termohigrómetro heredada falla 6 vs 3; código de termohigrómetro intacto. Build requiere configuración Firebase. QR usa CDN existente. 


## CAMBIOS_V1.1.415.md

V1.1.415: responsables operativos seleccionables; cuenta autenticada conservada; actualizar reglas Firestore. PDF histórico identifica únicamente cuentas conocidas. Sin prueba en navegador.


## CAMBIOS_V1.1.419.md

# ELISA personal predefinido
Base: ZIP V1.1.416 entregado por el usuario. Catálogo fijo de 12 personas para campo y servicios externos; sin conexión SGC ni configuración Netlify adicional. Selección de equipos por familias en campo. Se mantiene la autenticación y el historial. Reglas sin cambios respecto de V1.1.416. Prueba sintáctica realizada; pendiente prueba en navegador/Firebase. Las salidas múltiples conservan las transacciones individuales de la base, no una transacción global. Los catálogos de analistas de calibración y mantenimiento no se modifican.


## CORRECCION_V1.1.227.md

V1.1.227: corrección de inicialización DOM (TDZ) en pestaña Intervalo IA. En V1.1.226 se accedía a $ antes de su declaración, deteniendo la función antes de getCalibrationDraft y provocando que no se recuperara el borrador Firebase. Se conserva el esquema y clave de borradores de V1.1.225 y se mantienen mejoras de intervalo V1.1.226. No se escriben ni migran datos automáticamente.


## DESPLIEGUE_V1.1.225.md

# ERP Metrológico V1.1.225 – Firebase integrado

Esta versión parte de V1.1.224 e incluye el archivo `.env` de **configuración web pública** de Firebase recuperado del proyecto facilitado por el usuario. No contiene claves privadas de servicio ni credenciales de usuario. No difunda el paquete innecesariamente.

## Publicación por Terminal (GitHub → Netlify)

```bash
npm ci
npm run build
```

No publique si la compilación falla. El ZIP es el **código fuente**, no la carpeta `dist` compilada. Al cargar a GitHub, `.env` está excluido por `.gitignore`, por lo que Netlify **no lo recibirá desde GitHub**. Para ese flujo, configure las seis variables `VITE_FIREBASE_*` en **Netlify → Site configuration → Environment variables** (valores disponibles en el `.env` incluido en este paquete), con alcance Builds. Haga luego un nuevo despliegue.

Si usa despliegue manual de la carpeta `dist`, ejecute primero `npm ci && npm run build` en la carpeta del proyecto y publique `dist` solo después de comprobar que compila y que puede iniciar sesión. Nunca suba directamente el ZIP fuente como sitio estático.

No se pudo ejecutar la compilación integral en el entorno de generación porque la instalación de dependencias no concluyó. Verifique también firma P12, sincronización y cálculos antes de usar en producción.


## ELISA_CONNECT.md

# ELISA SMART CONNECT — 6.4.1
1. Publicar primero ERP Metrológico V1.1.411. En Netlify del ERP añadir VITE_SGC_ALLOWED_ORIGINS con el origen exacto del SGC publicado (https://nombre-real.netlify.app, sin barra final). Se pueden separar orígenes con comas. No usar comodines. Reconstruir el sitio.
2. Publicar SGC V1.2.344. Por defecto usa https://metrologia-psi.netlify.app; si cambia, definir VITE_METROLOGY_URL en Netlify del SGC y reconstruir.
3. En SGC: 6.4 > 6.4.1 > Inventario > Conectar Metrología. Permitir ventana emergente, iniciar sesión en Metrología si se solicita y pulsar Autorizar consulta de solo lectura. El ERP devuelve el resumen calculado con avRows original. No se transfieren tokens, credenciales ni PDFs. El acceso a la ficha original mantiene autenticación independiente.
4. Actualizar repite consulta; caché en memoria 5 min al volver al módulo. La fecha siempre indica consulta puntual, no sincronización continua. Los datos no se guardan en SGC Firestore. No se modifican reglas existentes. El puente hereda los permisos de lectura existentes del ERP; no constituye un endurecimiento global de sus reglas.
5. Local: probar SGC con npm install, npm run build, npx netlify dev (8888). Para ERP local usar sus variables Firebase existentes y npm run dev:web -- --port 5174; en SGC .env.local VITE_METROLOGY_URL=http://localhost:5174. El ERP en modo Vite dev admite localhost:8888 y localhost:5173. Si se prueba SGC local contra ERP publicado, agregar explícitamente http://localhost:8888 a la lista temporal y retirar después.
6. Validar categorías EI/MV/PF, comparar cantidades con ERP, probar filtro y ficha, denegar origen no autorizado, cerrar ventana sin autorizar, probar desconexión y actualización. No se ha validado con Firebase real ni navegador. Cobertura de métodos y otros recursos siguen pendientes.


## ETAPA_421.md

# ELISA SMART SESSION 1.1.421 — entorno de pruebas
Base 420. Autenticación Firebase mediante token personalizado firmado por cuenta de servicio de Metrología, identidad validada por SGC. Sesión visual de 15 minutos, sin acceso a datos privados ni movimientos. Las reglas excluyen cuentas custom y prefijo sgc-qr- de todos los permisos privados existentes; QR público conserva lectura puntual. No habilitar producción: aún faltan permisos operativos, revocación efectiva de tokens, controles de abuso, FEI, bitácora y PDF. El cierre visual no revoca refresh tokens; las reglas deniegan acceso privado incluso con token vigente. Las cuentas custom preexistentes también quedan excluidas: verificar compatibilidad.
## Configuración
En Netlify Metrología: SGC_IDENTITY_ORIGIN, METROLOGY_IDENTITY_SECRET (igual al SGC), METROLOGY_SERVICE_ACCOUNT_JSON (cuenta de servicio del proyecto Metrología, privada), VITE_FIREBASE_PROJECT_ID (proyecto Metrología), METROLOGY_IDENTITY_SESSION=false por defecto. No incluir secretos en Git. Desplegar SGC etapa 1 en pruebas. Publicar primero reglas de Firestore y Storage en proyecto de pruebas; verificar rechazo de lecturas/escrituras con token custom y funcionamiento del correo habitual. Solo después activar METROLOGY_IDENTITY_SESSION=true en pruebas.
Local: npm install; npx netlify dev. ERP habitual: npm run dev.
Reglas: npx firebase-tools login; npx firebase-tools deploy --only firestore:rules,storage --project ID_PROYECTO_PRUEBAS. Storage requiere estar habilitado; si no existe, desplegar firestore:rules por separado y verificar que no haya acceso Storage.
Validar PIN correcto/incorrecto, excluido, expiración, recarga, cierre, reglas, acceso habitual. No probado contra Firebase real ni compilado Vite.


## ETAPA_422.md

# V1.1.422 — Bitácora piloto de novedades
Base 421. Nueva colección aislada qrSignedNotes: registro de novedades con identidad de sesión, fecha servidor y huella SHA-256 calculada en cliente. No constituye FEI definitiva: las reglas no recalculan el hash ni verifican correspondencia del JSON. No modifica movimientos ni disponibilidad. Lectura propia y de Calidad; sin edición ni eliminación. Expiración de permisos QR aplicada en reglas para esta colección. No hay PDF, QR documental, reautenticación de firma ni revocación de tokens. No publicar en producción. Configuración de identidad: ETAPA_421.md. Probar reglas en emulador/proyecto de pruebas antes de activar. npm install; npx netlify dev. Reglas: npx firebase-tools deploy --only firestore:rules --project ID_PROYECTO_PRUEBAS. Storage sin cambios respecto de 421.


## ETAPA_423.md

V1.1.423 — exportación PDF de bitácora piloto, búsqueda y comprobación local SHA-256 contra campos guardados. No autentica la firma ni prueba integridad frente a un cliente malicioso. No registra movimientos reales, no genera PG0415, no incorpora FEI definitiva ni QR documental. Reglas sin cambios. Mantener en pruebas. npm install; npx netlify dev. Configuración según ETAPA_421.md. No se ha probado Firebase ni compilado Vite.


## ETAPA_424.md

Retorno de campo firmado por sesión: cierre y liberación del bloqueo en una transacción. No requiere nueva verificación del supervisor. Retornos históricos pendientes conservan su flujo anterior. No modifica evaluación técnica de servicios externos ni controles metrológicos. La identidad PIN sigue aislada del flujo real; FEI definitiva pendiente. Reglas sin cambios; no publicar como versión definitiva. Pruebas de Firebase pendientes.


## ETAPA_425.md

# 1.1.425 — FEI de movimientos (avance parcial)
Añade evidencia de sesión y SHA-256 en cliente a salida/retorno de campo y salida/recepción de proveedor existentes. No habilita movimientos con PIN: las cuentas restringidas siguen aisladas. La huella no es firma criptográfica de servidor ni acredita por sí sola integridad del documento completo. Fecha oficial de movimiento sigue siendo serverTimestamp. El nombre de sesión puede diferir del responsable seleccionado. Reglas conservan campos FEI de campo existentes y permiten returnFei en recepción externa. No modifica Storage. Pendientes: integración operativa PIN, validación servidor, inmutabilidad completa, PDF/QR, pruebas Firebase. No publicar en producción.
Local: npm install; npm run dev; npx netlify dev. Pruebas: npx firebase-tools deploy --only firestore:rules --project ID_PROYECTO_PRUEBAS.


## ETAPA_426.md

# 1.1.426 — acceso operativo parcial
Retorno real de campo mediante PIN SGC, usando transacción existente y reglas que exigen identidad, estado abierto, bloqueo asociado y cierre atómico. No permite salida PIN ni recepción externa PIN. Los movimientos históricos sin bloqueo requieren gestión administrativa. La lista de movimientos abiertos es visible a las cuentas QR autorizadas; no se concede acceso al inventario técnico. FEI sigue siendo evidencia de sesión y hash cliente, no validación criptográfica de servidor. Sin prueba de emulador ni Firebase real. No publicar en producción. Configuración Netlify según ETAPA_421.md. npm install; npm run dev; npx netlify dev. Reglas en pruebas: npx firebase-tools deploy --only firestore:rules --project ID_PROYECTO_PRUEBAS.


## ETAPA_427.md

# 1.1.427 — ELISA SMART CHECKOUT (pruebas)
Salida real PIN con movimiento y bloqueo atómicos, identidad de sesión y FEI cliente. Calidad habilita cada equipo por 8 horas desde Control de Campo QR > Habilitar salidas QR. Es un control provisional: no recalcula todos los vencimientos en servidor; revocar habilitación ante cambios, no publicar en producción. Se comprueba estado ACTIVO en reglas y bloqueo compartido. Dotación completa obligatoria, una salida por equipo; actualizar lista de ingresos recargando la sesión/página. No habilita servicios externos PIN. No se han probado reglas ni Firebase real. npm install; npm run dev; npx netlify dev. Reglas: npx firebase-tools deploy --only firestore:rules --project ID_PROYECTO_PRUEBAS. Configuración ETAPA_421.md.


## ETAPA_428.md

# V1.1.428 — disponibilidad automática (pruebas)
El servidor valida token Firebase, consulta inventario, configuración y movimientos, emite autorización interna de 60 segundos por usuario; reglas comparan instantáneas de equipo y dotación. Sin botón manual. Política conservadora: exige fechas explícitas y resultado positivo en currentControl, excluye calibraciones internas por método y controles sin fechas, no interpreta rectificaciones ni documentos independientes. La bitácora muestra movimientos propios sin duplicarlos; PDF sigue siendo de novedades. Lecturas completas por consulta: evaluar cuota Spark antes de producción. No se han probado reglas, compilación ni Firebase real. No publicar en producción. Configuración de ETAPA_421.md. npm install; npx netlify dev; npx firebase-tools deploy --only firestore:rules --project ID_PROYECTO_PRUEBAS.


## ETAPA_429.md

# V1.1.429 — Motor metrológico (pruebas)
Evalúa cada CAL_METHOD y EXT_POINT con evidencia VIGENTE archivada, resultado explícito y fechas válidas. Rectificación interna vinculada al original, con motivo y aprobador, sin modificar PDF. Bloquea evidencia ambigua, inconsistente o vencida (incluido día de vencimiento). No infiere fechas de planificación. Caché de listado por usuario/proyecto 15 segundos, máximo 100 entradas por instancia; autorización siempre consulta nuevamente. Consultas filtradas de movimientos activos y documentos vigentes. Aún lee inventario y documentos vigentes completos en cada autorización; no garantiza cuota Spark. No verifica contenido PDF, firma P12 ni enlaces. Rectificaciones encadenadas no soportadas. Existe ventana de hasta 60 segundos entre permiso y transacción: reglas anteriores comparan equipo/configuración y bloqueo, no documentos independientes; no apto para producción. No se modifican reglas. Pruebas unitarias: node tests/field-policy.test.mjs. No se probó Firebase real ni compilación completa. Configuración ETAPA_421.md.


## ETAPA_430.md

# V1.1.430 — ELISA SMART ATOMIC SECURITY

Las operaciones QR de campo se ejecutan en el servidor mediante una transacción Firestore REST de lectura/escritura. La salida consulta equipo, configuración, bloqueo, movimientos y documentos del equipo dentro de la misma transacción; no emite permisos temporales. El ingreso verifica movimiento y bloqueo y cierra ambos en un commit. La FEI y SHA-256 se generan en servidor a partir de la identidad autenticada y datos del movimiento; no equivalen a firma certificada P12. Las fechas de registro Firestore usan REQUEST_TIME. Las reglas deniegan escrituras directas QR en movimientos y bloqueos; los accesos administrativos preexistentes se conservan.

Desplegar primero en pruebas las reglas y funciones Netlify conjuntamente. Variables de identidad existentes requeridas. No activar en producción sin pruebas de concurrencia, cambios de documentos, expiración de sesión, retorno duplicado y reglas. La caché solo sirve para mostrar disponibilidad. Las consultas por equipo incluyen historial; medir lecturas Spark. El cambio no incluye servicios externos por PIN ni modifica los flujos administrativos. Las transacciones abortadas por conflicto deben repetirse desde la interfaz; no hay reintento automático. No se ha validado el API real ni la compilación completa.


## ETAPA_431.md

# V1.1.431 — ELISA SMART EXTERNAL SERVICE CONNECT
Integra salida e ingreso de proveedores por sesión PIN existente, usando la función field-availability y las colecciones existentes. La salida permite equipos no conformes o vencidos para reparación/calibración, pero no equipos de baja ni con movimientos activos. La recepción conserva el bloqueo hasta evaluación de Calidad por el flujo administrativo existente. FEI y SHA-256 en servidor; PDF PG0415 muestra ambas huellas. No se cambian reglas: las sesiones QR no escriben directamente. El proveedor se escribe libremente; no se actualiza catálogo desde QR. La consulta lista inventario y movimientos activos y propios; medir consumo Spark. No se modifica SGC ni URL QR. No se ha probado Firebase real, concurrencia ni compilación completa; mantener en pruebas. El cierre técnico y PDF siguen en interfaz administrativa; no hay QR documental nuevo. Pruebas existentes de política (10) y sintaxis superadas; no son pruebas de integración de proveedores.


## ETAPA_432.md

# V1.1.432 — ELISA SMART DOCUMENT TRACEABILITY
Cierre administrativo agrega FEI interna de sesión y archivo lógico del expediente (JSON + SHA-256) en la misma transacción. PDF PG0415 conserva diseño, añade tercera huella, comprobación y QR institucional autenticado. El QR usa el dominio público estable existente; requiere cuenta administrativa con lectura. Registros anteriores no se migran ni se inventan firmas. No se archivan bytes PDF automáticamente: se regeneran desde el expediente. La huella no incluye fecha de cierre asignada por servidor ni todos los metadatos; no verifica equivalencia semántica de todos los datos firmados. Cierre y huella se calculan en cliente administrativo, no constituyen firma certificada ni prueba contra administrador privilegiado. Reglas modificadas; desplegar junto al código en pruebas. No se ha ejecutado compilación completa, emulador ni Firebase real. Pruebas locales: 4 de trazabilidad, 10 de política y sintaxis. El QR requiere CDN existente para generar imagen.


## ETAPA_433.md

# V1.1.433 — ELISA SMART INTEGRAL VALIDATION
Paquete de pruebas, no aprobado para producción. Se conserva el código de la etapa 433 sin alterar criterios metrológicos.
- 10 pruebas de política y 4 de trazabilidad superadas.
- Prueba termohigrómetro: esperado 3 meses, obtenido 6; pendiente confirmar criterio.
- Compilación y pruebas reales Firebase/Netlify pendientes.
- Firestore rules modificadas respecto a 432; Storage sin cambios.
- Archivo PDF en Firestore al generar desde Calidad; no automático al cierre. Pendiente validar equivalencia visual y expediente.


## INFRACAL_ESTADO.md

INFRACAL · FASE PRELIMINAR

Se añadió perfil INFRACAL, niveles de captura 25/50/100/200/250 mg/L y advertencia explícita. La firma y archivo final permanecen bloqueados porque la hoja Excel de 4 pestañas NO está aún trasladada ni verificada en su totalidad. No usar resultados de UV como conformidad INFRACAL.


## PILOTO_IDENTIDAD_420.md

# ELISA SMART IDENTITY — piloto de Metrología
Base 1.1.419. No concede sesión Firebase ni permisos nuevos. El acceso habitual sigue disponible. No publicar como solución operativa.
En Netlify de Metrología configurar SGC_IDENTITY_ORIGIN (origen HTTPS real del SGC), METROLOGY_IDENTITY_SECRET (mismo secreto privado de al menos 32 caracteres que SGC), METROLOGY_IDENTITY_PREVIEW=true únicamente en entorno de prueba. No usar prefijo VITE. El servicio SGC de etapa 1 debe estar desplegado en entorno de prueba y configurado. Deshabilitar piloto al terminar. No se modifican reglas Firebase.
Local: npm install; npx netlify dev. Para acceso habitual: npm run dev. Probar QR /campo y /servicios-externos, PIN válido, incorrecto, usuario excluido y servicio deshabilitado. No se ha probado con Firebase real. Pendiente sesión restringida, reglas, FEI, SHA-256, bitácora y PDF. No introducir credenciales reales hasta revisar ambos servicios y controles de abuso.


## REPARACION_FIREBASE_V1.1.232.md

Configuración .env recuperada de V1.1.231. predev verifica los seis parámetros y el proyecto antes de iniciar. No publicar .env en GitHub. Para Netlify configurar variables en su panel de entorno.

## V1.1.434
Acceso PIN directo por rutas operativas, separación del QR documental, mensajes de configuración y pruebas de rutas. Sin cambios de reglas.

## V1.1.435
Panel QR claro, custodia de campo, selección múltiple con transacciones individuales y devolución QR restringida al responsable original. Movimientos históricos administrativos requieren gestión administrativa. Sin cambios de reglas ni identidad. Pruebas reales y compilación pendientes.

## V1.1.436
Inventario QR separado de disponibilidad: actividades configuradas determinan visibilidad; diagnóstico metrológico y custodia bloquean salida. Selección persistente entre vistas. Sin cambios de reglas. Pruebas reales pendientes.

## V1.1.437
Corrige nombres de recursos REST Firestore en transacciones QR; formularios inline y diagnóstico de errores. Pendiente prueba real de Firebase y compilación.

## V1.1.438 — ELISA SMART UNIFIED ENGINE
- Comparación estructural de dotación independiente del orden de propiedades Firestore; actividad y dotación con diagnósticos separados.
- Mantenimiento externo sin frecuencia: por condición, sin vencimiento artificial; evidencia existente y condición posterior deben ser aceptables. Mantenimiento periódico conserva vigencia obligatoria.
- Política compartida con disponibilidad 6.4.1 como control adicional; Inventario Maestro conserva su presentación de programa. No se ha verificado equivalencia total de todos los módulos ni datos reales.
- Sin cambios de reglas o variables. Pruebas locales de política, dotación, rutas y trazabilidad; pendiente compilación y transacciones reales.

## V1.1.439
Bitácora mensual PG0415 V02 de movimientos de campo, general y personal. Exportación de novedades separada. Sin cambios de reglas.

## V1.1.440
PG0415: QR por movimiento, consulta autenticada de FEI, resumen mensual y archivo PDF de solo creación desde servidor. Archivo máximo 600 KB; la huella verifica bytes, no la correspondencia semántica del PDF con Firebase. QR individual consulta estado actual. Requiere acceso institucional; no publica datos personales. QR generado con CDN existente.

## V1.1.448
- Inventario compacto ELISA, filtros locales y reintento QR diferencial con espera progresiva.

## V1.1.449
Selector de 11 familias de referencia SGC 6.4.3 (V1.2.375), catálogo extensible, sugerencia por nombre, estructura técnica automática sin valores transferidos, información complementaria plegable. No modifica reglas ni expedientes históricos. El catálogo agrega una suscripción documental a la arquitectura existente. Pendiente aprobación del catálogo y pruebas integrales.

## V1.1.450
Catálogo fijo de 18 familias, sin alta libre ni duplicación por catálogo histórico. Clasificación sugerida local; valores históricos conservados hasta revisión. Sin cambios de reglas.

## V1.1.451 — ELISA SMART METROLOGY (etapa inicial)
- Aplicabilidad explícita, sugerencias locales por familia, tarjetas de magnitudes y justificación.
- Corrección aditiva solo con dos valores válidos; confirmación antes de reemplazar puntos.
- Se conservan campos de intercambio existentes. Integración externa y aprobación/historial específico de correcciones pendientes de validación.

## V1.1.452 — ELISA Metrology Pro
- Resumen compacto, detalles expandibles, sugerencias de unidades y magnitudes al confirmar control. Conserva esquema de intercambio.

## V1.1.453
Planificador compacto, perfiles existentes protegidos, recuperación explícita de puntos numéricos sin valores inventados.

## V1.1.456 — ELISA SMART MASTER INTEGRITY
- Revisión transversal local de siete etapas con navegación directa y advertencias no bloqueantes.
- Perfil específico de cabina de flujo y reconocimiento de muflas; sugerencias no cambian la aplicabilidad por sí solas.
- Revisión de trabajo y última revisión firmada visibles; se conserva el mecanismo P12 y el esquema de intercambio.
- Sin cambios de reglas Firebase. Pendiente validar navegador, compilación y conexiones externas; prueba histórica de termohigrómetro falla (6 != 3).

## V1.1.457 · ELISA SMART INVENTORY & P12
- Inventario compacto con controles desplegables; centro QR con búsqueda, selección filtrada y contador; conserva dimensiones e identificadores.
- Consulta de equipo: familia, datos técnicos pendientes explícitos, impresión individual y firma contextual.
- P12: QR documental de identificación (revisión y huella de contenido) antes de firmar; SHA-256 del PDF final calculado localmente. No constituye verificación pública en línea.
- Solicitud de reincorporación desde fuera de servicio genera pendiente PG0413 sin activar el equipo. La evaluación formal completa sigue pendiente.
- Sin cambios en reglas Firebase. Validación de sintaxis y pruebas locales; compilación y firma real pendientes.

## V1.1.458 — ELISA PDF MASTER
- Rediseño de ficha PDF, secciones adaptativas, encabezado repetido, controles y QR diferenciados.

## V1.1.459 — ELISA SMART VERIFY
QR documental URL, registro público por revisión, puntero de última publicación, comparación SHA-256 local y descarga autorizada. Conserva P12 y QR físico.

## V1.1.461
Perfil técnico por marca/modelo, publicación por Calidad y revisiones independientes. Requiere desplegar firestore.rules.

## 1.1.462
Centro de calibración interna: indicadores interactivos, alertas documentales independientes y menú contextual único. Sin cambios de reglas.

## V1.1.463 — ELISA SMART CALIBRATION REPORT
- Estilo de informes nuevos de conductividad, OD, UV y calibración general: encabezado celeste, secciones, tablas adaptativas con cabecera repetida y estados diferenciados.
- Menú contextual flotante sin expansión de filas.
- No modifica reglas Firebase, cálculos ni archivos archivados. Pendiente validación visual y compilación con dependencias.

## V1.1.464 — ELISA SMART HISTORICAL PDF
- Reconstrucción local bajo demanda de informes internos con datos estructurados históricos; copia explícitamente sin firma, original intacto.
- Acciones ELISA en Calibración Interna, Expediente e historial. Sin escrituras ni cambios de reglas.
- Turbidez usa tablas ELISA; Captador MP encabezado celeste. No se reemplazan firmas ni se recalculan controles.
- Pendiente: validación visual con registros reales y flujo de nueva firma/revisión documental. Sin datos suficientes se conserva consulta original.

## V1.1.465 — ELISA SMART PDF ENGINE
- Encabezado común y tablas compactas para siete generadores; flujo continuo en conductividad, OD y UV.
- Originales firmados y reglas sin cambios. Validación visual y build pendientes.

## V1.1.467
- Comparación canónica de datos, revisión desde servidor y menú oficial único.
- Sin cambios en reglas Firebase.

V1.1.473: motor de deriva firmado OD; otras familias sin migrar.

## V1.1.476
- OD: se eliminan las acciones de copia histórica ELISA; se conserva el PDF original y el flujo normal de generación y firma con QR.

## V1.1.479 — ELISA SMART TRACEABILITY
Seguimiento transaccional en el mismo evento manual; sin cambios de disponibilidad ni reglas Firebase.

## V1.1.480 — ELISA SMART EVENT EXPERIENCE
- Panel de equipo, expedientes abiertos y progreso visual.

## V1.1.481 — ELISA SMART EVENT CONTINUITY
- Acceso directo al seguimiento histórico, contador de expedientes formalizados y corrección transaccional que conserva etapas.

## V1.1.482 — ELISA SMART EVENT FOLLOW-UP
- Datos de proveedor y fechas para revisión externa; continuidad inmediata y responsable técnico por etapa.

## V1.1.495
Dosímetros: una magnitud sugerida, selección de 94/114 dB a 1 kHz, un punto por ejecución, confirmación de criterio y patrón. Sin migración de fichas existentes.

## V1.1.498
- PDF de verificación: estilo ELISA, QR informativo P12 para todos los perfiles, presentación numérica sin residuos binarios.
