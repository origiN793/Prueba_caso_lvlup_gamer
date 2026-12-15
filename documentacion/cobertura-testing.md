# Documento de Cobertura de Testing

## 1. Objetivo

Este documento describe el entorno, herramientas, casos, resultados y
limitaciones de las pruebas frontend y backend.

## 2. Frontend

### Herramientas

- Vitest 5.
- Testing Library.
- Jest DOM.
- User Event.
- V8 Coverage.
- jsdom.

### Comandos

```bash
cd tienda-react
npm run test:ejecutar
npm run test:cobertura
```

El reporte HTML se genera en `tienda-react/coverage/index.html`.

### Resultados verificados

- 25 archivos de prueba.
- 143 pruebas aprobadas.
- Statements: 79,95 %.
- Branches: 66,06 %.
- Functions: 77,94 %.
- Lines: 82,13 %.

### Estrategia de pruebas

- Los servicios se simulan con `vi.mock`.
- Los componentes se renderizan con `MemoryRouter`.
- `userEvent` simula interacción real.
- `waitFor` y `findBy...` esperan operaciones asincrónicas.
- `localStorage` se usa para probar persistencia de sesión.
- Las respuestas HTTP se simulan para probar éxito y error.

### Casos cubiertos

- validaciones de formularios y RUN;
- formato de precios;
- roles y sesión;
- login correcto y credenciales rechazadas;
- registro;
- catálogo y detalle;
- carrito, pago correcto y pago rechazado;
- rutas protegidas;
- servicios Axios e interceptores;
- páginas administrativas;
- formularios de productos y usuarios;
- boletas y detalle.

### Análisis

La cobertura supera el 79 % de statements y el 82 % de líneas. Los archivos
administrativos mejoraron notablemente con las nuevas pruebas. El archivo
`App.jsx` y `AdminLayout.jsx` siguen con cobertura baja porque dependen de
rutas completas y navegación de la aplicación.

## 3. Backend

El backend externo está en:
`https://github.com/origiN793/backend-pagina-lvl-up`.

### Herramientas

- JUnit 5.
- Mockito.
- Spring Boot Test.
- BCryptPasswordEncoder.

### Comando

```bash
cd backend-pagina-lvl-up
mvn test
```

### Resultados verificados

- 24 pruebas aprobadas.
- 0 fallos.
- 0 errores.
- 0 pruebas omitidas.

### Casos cubiertos

- credenciales correctas;
- contraseña incorrecta;
- correo inexistente;
- usuario desactivado;
- renovación de tokens;
- hash BCrypt y comparación;
- creación, actualización y eliminación de usuarios;
- productos;
- boletas;
- generación y validación de JWT.

### Cobertura pendiente

El backend no tiene JaCoCo configurado ni un reporte de porcentajes. Para
completar el entregable debe agregarse el plugin JaCoCo y conservar el reporte
HTML generado.

## 4. Calidad y límites

- Las pruebas frontend verifican componentes y lógica, pero no reemplazan
  pruebas E2E con navegador real.
- Las pruebas backend unitarias verifican servicios; faltan pruebas de
  integración de controladores y seguridad.
- La cobertura no demuestra ausencia de errores por sí sola.
- Los resultados deben volver a ejecutarse después de cualquier cambio.

## 5. Evidencia

- Frontend: `tienda-react/coverage/index.html`.
- Backend: salida de `mvn test` y reporte Surefire en `target/surefire-reports`.
- Documento de resultados: este archivo.
