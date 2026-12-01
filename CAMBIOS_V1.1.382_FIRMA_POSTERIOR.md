# V1.1.382 · Firma posterior de verificaciones y calibraciones internas

- En Expediente Digital, menú «···» de informes internos generados, vigentes y sin firma: «Firmar documento P12».
- Ventana de firma con certificado P12/PFX, contraseña y motivo, limitada al Coordinador de Calidad configurado.
- Firma criptográfica del PDF archivado mediante el motor P12 existente; sin regenerar resultados ni alterar fecha de ejecución.
- El PDF original se conserva como revisión histórica; se crea evidencia firmada vigente vinculada al ID de origen.
- Centro de Alertas evalúa documentos vigentes, evitando alertas de originales históricos una vez firmados.
- No se modificaron reglas de Firestore ni registros existentes. El motor local P12 debe estar activo.
- Validación: `node --check src/main.js`. Sin prueba integral de navegador/Firebase.
