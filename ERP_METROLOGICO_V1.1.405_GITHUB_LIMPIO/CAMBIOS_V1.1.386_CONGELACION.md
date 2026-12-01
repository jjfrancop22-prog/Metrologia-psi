# V1.1.386 — Perfil de congelación para termohigrómetro
- Nuevo selector opcional **Uso exclusivo: temperatura −20 °C a −10 °C** dentro del análisis de control externo.
- Activado: crea exclusivamente puntos −20 °C y −10 °C, con EMP ±1 °C de la política PSI existente; elimina humedad del formulario evaluado.
- Filtra los puntos extraídos del certificado actual y anterior por magnitud y punto exacto; no inventa errores ni incertidumbres.
- Comparación de deriva por punto existente en el motor de termohigrómetro; falta de antecedente comparable no se presenta como deriva calculada.
- Bordes definidos en las tablas del análisis y antecedente.
- El perfil es optativo para no afectar a otros termohigrómetros. Confirmar manualmente que el equipo seleccionado es el de congelación.
- No se modificaron reglas Firebase, firmas ni el motor general de otras familias.
- **Límites de validación:** sintaxis JS comprobada; prueba existente `tests/thermohygrometer.test.mjs` falla en aserción previa (espera 3 filas y obtiene 4); sin prueba integrada de interfaz/Firebase.
