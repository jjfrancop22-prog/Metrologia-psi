# V1.1.387 — Control exclusivo de congelación

- EMP editable en °C, aplicado a los dos puntos.
- Error actual y U expandida actual visibles y editables por punto.
- Antecedentes separados con Error anterior y U anterior.
- Identidad de certificado anterior: permite código no extraído si no existe identificación en PDF, conservando validación de códigos explícitos diferentes.
- Tabla de resultado exclusiva con ΔError y |deriva| por punto; evita mensaje de humedad ausente en perfil de congelación.
- Se requiere fecha/número del certificado previo cuando hay errores previos; no se inventa deriva.
- Prueba sintáctica JS satisfactoria. Prueba histórica termohigrómetro existente aún falla (4 filas vs 3 esperadas), pendiente de revisar; pruebas integrales Firebase no realizadas.
