# Documento de Cobertura de Testing

## Frontend
Herramientas: Vitest 5, Testing Library y V8 Coverage.

Comandos:
```bash
npm run test:ejecutar
npm run test:cobertura
```

Cobertura generada en `tienda-react/coverage/index.html`.

Resultado real del comando `npm run test:cobertura`:

- 24 archivos de prueba.
- 136 pruebas aprobadas.
- Statements: 60.02%.
- Branches: 50.5%.
- Functions: 60.45%.
- Lines: 61.73%.

Casos cubiertos: validaciones de formularios, RUN, formato de precios, roles,
sesión, servicios/interceptores, login, registro, carrito, catálogo, contacto,
encabezado, rutas protegidas, páginas administrativas y detalle de producto.

## Backend
El backend externo debe cubrir sus controladores, servicios y repositorios con
pruebas JUnit/Spring Boot. Conservar el informe de cobertura del repositorio backend
como parte del entregable.
