# Documento de APIs e Integración

## Arquitectura
React consume la API REST mediante Axios. El archivo `src/servicios/api.js`
configura la URL base `/api/v1`, adjunta el access token y renueva la sesión
mediante el refresh token ante una respuesta 401.

El backend externo recibe peticiones REST y usa Spring Security/JWT.
La sesión se guarda en `localStorage`, por lo que persiste al recargar.

## Flujo de autenticación
1. El usuario envía correo y contraseña a `/auth/login`.
2. Spring verifica la contraseña con BCrypt.
3. La API entrega access token y refresh token.
4. React guarda ambos tokens y actualiza el perfil.
5. Ante 401, Axios solicita `/auth/refresh`.
6. Si el refresh expira o es inválido, React borra la sesión.

## Flujo CRUD
- Catálogo: `GET /productos`
- Detalle: `GET /productos/{id}`
- Administración: métodos POST, PUT y DELETE protegidos.
- Usuarios: CRUD protegido por rol Administrador.
- Compra: `POST /boletas`, con descuento transaccional de stock.

## Variables
- React: `VITE_API_URL=/api/v1` en desarrollo y producción.
- Backend: puerto 8082 y configuración JWT en `application.properties`.
