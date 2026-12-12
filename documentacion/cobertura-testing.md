# Documento de Cobertura de Testing

## Frontend
Herramientas: Vitest 5, Testing Library y V8 Coverage.

Comandos:
```bash
npm run test:ejecutar
npm run test:cobertura
```

Cobertura generada en `tienda-react/coverage/index.html`.
Casos cubiertos: validaciones de formularios, formato de precios, rutas protegidas,
sesión local, roles, datos administrativos y servicios/interceptores.

## Backend
El backend externo debe cubrir sus controladores, servicios y repositorios con
pruebas JUnit/Spring Boot. Conservar el informe de cobertura del repositorio backend
como parte del entregable.
