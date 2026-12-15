# Documento de APIs e Integración

## 1. Arquitectura

```text
React/Vite
   |
   | Axios + JSON
   v
Spring Boot REST /api/v1
   |
   | JPA/Hibernate
   v
H2 (desarrollo) / MySQL (producción)
```

- Frontend: `tienda-react`.
- Backend: repositorio `backend-pagina-lvl-up`.
- API: `/api/v1`.
- Seguridad: Spring Security + JWT.
- Persistencia: JPA.

## 2. Configuración frontend

Archivo: `tienda-react/src/servicios/api.js`.

```env
VITE_API_URL=http://localhost:8082/api/v1
```

El cliente Axios:

- usa la URL base configurada;
- adjunta `Authorization: Bearer <accessToken>`;
- intenta renovar el token ante 401;
- borra la sesión si el refresh falla;
- transforma respuestas de error a mensajes comprensibles.

## 3. Configuración backend

Puerto: `8082`.

Perfiles:

- `h2`: base en memoria para desarrollo.
- `mysql`: base MySQL mediante variables `DB_URL`, `DB_USUARIO` y `DB_CLAVE`.

El perfil se selecciona con `SPRING_PROFILES_ACTIVE`.

## 4. Flujo de autenticación

1. React envía correo y contraseña a `/auth/login`.
2. Spring busca el usuario por correo.
3. `PasswordEncoder.matches()` compara la contraseña con BCrypt.
4. Si es válida, genera access y refresh token.
5. React guarda tokens y perfil.
6. Cada petición protegida usa el access token.
7. Ante 401, React usa `/auth/refresh`.
8. Si falla el refresh, elimina la sesión y redirige al login.

## 5. Flujo CRUD

### Lectura

- catálogo: `GET /productos`;
- detalle: `GET /productos/{id}`;
- usuarios: `GET /usuarios`;
- boletas: `GET /boletas`.

### Creación

- registro: `POST /auth/registro`;
- producto: `POST /productos`;
- usuario: `POST /usuarios`;
- compra: `POST /boletas`.

### Actualización

- producto: `PUT /productos/{id}`;
- usuario: `PUT /usuarios/{id}`.

### Eliminación

- producto: `DELETE /productos/{id}`;
- usuario: `DELETE /usuarios/{id}`.

## 6. Roles y autorización

| Rol | Acceso |
|---|---|
| Cliente | Catálogo, perfil, compra y boletas propias. |
| Vendedor | Consulta productos y boletas. |
| Administrador | CRUD de productos y usuarios; consulta boletas. |

El frontend protege rutas con `RutaProtegida.jsx`. El backend aplica permisos
mediante Spring Security.

## 7. Manejo de errores

El frontend usa `mensajeDeError()` para:

- leer `response.data.mensaje`;
- mostrar error de conexión;
- mostrar mensajes de validación por campo;
- evitar que una respuesta fallida se vea como éxito.

Ejemplos:

- 401: credenciales o token inválido;
- 403: permisos insuficientes;
- 404: recurso inexistente;
- 409: conflicto de negocio;
- 400: validación fallida.

## 8. Integración de compra

1. `Carrito.jsx` crea una lista de `{producto, cantidad}`.
2. `boletas.js` transforma cada línea a `{productoId, cantidad}`.
3. Envía `POST /boletas`.
4. El backend valida stock y crea boleta transaccionalmente.
5. Si es correcto, React muestra boleta y vacía carrito.
6. Si falla, conserva carrito y muestra error.

## 9. Verificación

### Frontend

```bash
cd tienda-react
npm run test:ejecutar
npm run build
```

### Backend

```bash
cd backend-pagina-lvl-up
mvn test
```

### Integración manual

1. Inicie el backend.
2. Inicie el frontend.
3. Registre una cuenta.
4. Inicie sesión.
5. Agregue productos al carrito.
6. Realice una compra.
7. Consulte la boleta en administración.
8. Pruebe una contraseña incorrecta y un rol sin permisos.
