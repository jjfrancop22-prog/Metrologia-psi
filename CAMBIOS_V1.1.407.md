# V1.1.407 — QR ELISA automático
- Al iniciar sesión se reconcilian los equipos; posteriormente se publican los equipos afectados por cambios confirmados en inventario, expediente, programa e historial manual. Se agrupan cambios y se reintentan errores de publicación.
- Se evita escribir una publicación derivada idéntica; se muestra fecha de última publicación. No se cambian enlaces QR ni reglas respecto de V1.1.406.
- Requiere una sesión ERP autenticada activa; no es un proceso de servidor. Los cambios realizados fuera del ERP se reconcilian al iniciar sesión. Las lecturas iniciales adicionales consumen cuota Firestore.
- Mantener Actualizar QR como respaldo. Verificar en Firebase real antes de producción. PDF de consulta, no originales firmados. Historial público conserva límite de 150 eventos.
