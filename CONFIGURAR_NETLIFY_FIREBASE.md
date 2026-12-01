# Corregir el error de Firebase al desplegar con GitHub/Netlify

El error de pantalla ocurre cuando el bundle de Vite se construye sin las variables VITE_FIREBASE_*. El ZIP de origen contiene .env, pero Git ignora este archivo, por lo que GitHub/Netlify pueden no recibirlo.

1. En Netlify, abra Site configuration > Environment variables.
2. Copie los valores de su archivo .env LOCAL (sin publicarlos en capturas ni compartirlos) para estas seis variables: VITE_FIREBASE_API_KEY, VITE_FIREBASE_AUTH_DOMAIN, VITE_FIREBASE_PROJECT_ID, VITE_FIREBASE_STORAGE_BUCKET, VITE_FIREBASE_MESSAGING_SENDER_ID, VITE_FIREBASE_APP_ID.
3. Configure su alcance para Builds; guarde y ejecute Deploys > Trigger deploy > Clear cache and deploy site.
4. Desde Terminal, en el directorio del proyecto, ejecute: npm ci && npm run build. El chequeo abortará si faltan variables.
5. Compruebe el login, sincronización, EI-225 y PDF en un despliegue de prueba antes de actualizar producción.

No copie los valores a netlify.toml ni a un repositorio público. Los valores de configuración web Firebase no sustituyen las reglas de seguridad de Firestore/Storage.
