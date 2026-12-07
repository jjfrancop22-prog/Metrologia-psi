# Corregir el error de Firebase al desplegar con GitHub/Netlify

El error de pantalla ocurre cuando el bundle de Vite se construye sin las variables VITE_FIREBASE_*. El ZIP de origen contiene .env, pero Git ignora este archivo, por lo que GitHub/Netlify pueden no recibirlo.

1. En Netlify, abra Site configuration > Environment variables.
2. Copie los valores de su archivo .env LOCAL (sin publicarlos en capturas ni compartirlos) para estas seis variables: VITE_FIREBASE_API_KEY, VITE_FIREBASE_AUTH_DOMAIN, VITE_FIREBASE_PROJECT_ID, VITE_FIREBASE_STORAGE_BUCKET, VITE_FIREBASE_MESSAGING_SENDER_ID, VITE_FIREBASE_APP_ID.
3. Configure su alcance para Builds; guarde y ejecute Deploys > Trigger deploy > Clear cache and deploy site.
4. Desde Terminal, en el directorio del proyecto, ejecute: npm ci && npm run build. El chequeo abortará si faltan variables.
5. Compruebe el login, sincronización, EI-225 y PDF en un despliegue de prueba antes de actualizar producción.

No copie los valores a netlify.toml ni a un repositorio público. Los valores de configuración web Firebase no sustituyen las reglas de seguridad de Firestore/Storage.

## V1.1.434 — Acceso QR institucional
En Netlify Metrología, Environment variables, alcance Functions (y Builds para VITE_FIREBASE_PROJECT_ID):
- SGC_IDENTITY_ORIGIN: URL HTTPS real del sitio SGC, sin ruta.
- METROLOGY_IDENTITY_SECRET: secreto compartido de al menos 32 caracteres, idéntico al configurado en la función SGC metrology-identity. No usar prefijo VITE ni publicar en Git.
- METROLOGY_SERVICE_ACCOUNT_JSON: JSON completo de cuenta de servicio del proyecto Firebase Metrología, con permisos necesarios para las operaciones del servidor. Mantener privado.
- METROLOGY_IDENTITY_SESSION: true.
- VITE_FIREBASE_PROJECT_ID: ID del proyecto Metrología (coincide con project_id del JSON).
En SGC debe estar desplegada la función /.netlify/functions/metrology-identity y configurado su secreto y credenciales según su propia versión. No se incluye el código SGC en este ZIP.
Rutas operativas: /campo y /servicios-externos. Raíz y QR documental PG0415 conservan correo y contraseña. Abrir QR operativo con sesión administrativa activa cierra dicha sesión para exigir PIN; para volver a administración abrir la raíz y autenticarse. No se modifican reglas respecto a 433. Probar en entorno de pruebas antes de producción. No se ha comprobado conexión real ni compilación completa.
