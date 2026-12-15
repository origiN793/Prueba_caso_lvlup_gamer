# Documentación de APIs

## 1. Información general

- Base URL local: `http://localhost:8082/api/v1`
- Formato: JSON.
- Autenticación: `Authorization: Bearer <accessToken>`.
- Swagger UI: `http://localhost:8082/swagger-ui/index.html`.
- Especificación: `http://localhost:8082/v3/api-docs`.

## 2. Códigos HTTP

| Código | Uso |
|---|---|
| 200 | Operación correcta. |
| 201 | Recurso creado. |
| 204 | Eliminación correcta sin contenido. |
| 400 | Datos inválidos. |
| 401 | Credenciales o token inválido. |
| 403 | Permisos insuficientes. |
| 404 | Recurso inexistente. |
| 409 | Conflicto de negocio. |
| 500 | Error interno del servidor. |

## 3. Autenticación

### POST `/auth/registro`

Registra una cuenta con rol Cliente.

```json
{
  "run": "190110222",
  "nombre": "Ana",
  "apellidos": "Pérez",
  "correo": "ana@gmail.com",
  "password": "1234",
  "region": "Región Metropolitana de Santiago",
  "comuna": "Santiago",
  "direccion": "Av. Siempre Viva 123"
}
```

Respuesta: `201`.

### POST `/auth/login`

```json
{
  "correo": "ana@gmail.com",
  "password": "1234"
}
```

Respuesta:

```json
{
  "accessToken": "...",
  "refreshToken": "...",
  "usuario": {
    "id": 1,
    "nombre": "Ana",
    "correo": "ana@gmail.com",
    "rol": "CLIENTE"
  }
}
```

### POST `/auth/refresh`

```json
{
  "refreshToken": "..."
}
```

### GET `/auth/me`

Requiere access token. Devuelve el perfil del usuario autenticado.

## 4. Productos

| Método | Ruta | Rol | Resultado |
|---|---|---|---|
| GET | `/productos` | Público | Lista productos; admite `categoria`. |
| GET | `/productos/{id}` | Público | Obtiene producto por ID. |
| GET | `/productos/codigo/{codigo}` | Público | Obtiene producto por código. |
| POST | `/productos` | Administrador | Crea producto. |
| PUT | `/productos/{id}` | Administrador | Actualiza producto. |
| DELETE | `/productos/{id}` | Administrador | Elimina producto. |

Ejemplo de creación:

```json
{
  "codigo": "CO999",
  "nombre": "Producto nuevo",
  "descripcion": "Descripción",
  "precio": 10000,
  "stock": 5,
  "stockCritico": 1,
  "categoria": "Consolas",
  "imagen": "/images/example_image.jpg"
}
```

## 5. Usuarios

Todos los endpoints requieren rol Administrador.

| Método | Ruta | Resultado |
|---|---|---|
| GET | `/usuarios` | Lista usuarios. |
| GET | `/usuarios/{id}` | Obtiene usuario. |
| POST | `/usuarios` | Crea usuario. |
| PUT | `/usuarios/{id}` | Actualiza usuario. |
| DELETE | `/usuarios/{id}` | Elimina usuario. |

La contraseña puede quedar vacía en actualización para conservar la actual.

## 6. Boletas

Todos los endpoints requieren autenticación.

| Método | Ruta | Permiso |
|---|---|---|
| POST | `/boletas` | Cliente o Administrador. |
| GET | `/boletas` | Administrador o Vendedor. |
| GET | `/boletas/mias` | Usuario autenticado. |
| GET | `/boletas/{id}` | Administrador o Vendedor. |

Ejemplo de compra:

```json
{
  "lineas": [
    {
      "productoId": 1,
      "cantidad": 2
    }
  ]
}
```

El backend valida stock, crea la boleta y descuenta cantidades de forma
transaccional.

## 7. Errores

Ejemplo:

```json
{
  "mensaje": "No hay stock suficiente.",
  "campos": {}
}
```

Los errores de validación pueden incluir `campos` con el nombre y mensaje de
cada campo.
