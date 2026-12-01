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
