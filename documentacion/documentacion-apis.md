# Documentación de APIs

Swagger/OpenAPI está disponible en:
`http://localhost:8082/swagger-ui/index.html`

Especificación JSON:
`http://localhost:8082/v3/api-docs`

Base: `/api/v1`

## Autenticación
- `POST /auth/registro`
- `POST /auth/login`
- `POST /auth/refresh`
- `GET /auth/me`

## Productos
- `GET /productos`
- `GET /productos/{id}`
- `GET /productos/codigo/{codigo}`
- `POST /productos` — Administrador
- `PUT /productos/{id}` — Administrador
- `DELETE /productos/{id}` — Administrador

## Usuarios
- `GET /usuarios` — Administrador
- `GET /usuarios/{id}` — Administrador
- `POST /usuarios` — Administrador
- `PUT /usuarios/{id}` — Administrador
- `DELETE /usuarios/{id}` — Administrador

## Boletas
- `GET /boletas`
- `GET /boletas/{id}`
- `POST /boletas`

Las rutas protegidas usan `Authorization: Bearer <accessToken>`.
