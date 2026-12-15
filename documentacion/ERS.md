# Especificación de Requisitos de Software (ERS)

## 1. Identificación

| Campo | Valor |
|---|---|
| Proyecto | Level-Up Gamer |
| Asignatura | DSY1104 - Desarrollo Fullstack II |
| Versión | 1.0 |
| Fecha | 15-12-2026 |
| Frontend | React + Vite + Bootstrap |
| Backend | Spring Boot + Spring Security + JWT |
| Base de datos | H2 en desarrollo; MySQL en producción |

## 2. Propósito y alcance

Level-Up Gamer es una tienda online chilena para videojuegos, consolas,
computadores y accesorios. El sistema permite consultar productos, gestionar
un carrito, registrar clientes, iniciar sesión por roles, administrar productos
y usuarios, crear boletas y controlar stock.

El alcance incluye:

- catálogo público;
- registro e inicio de sesión;
- carrito y compra;
- administración de productos y usuarios;
- consulta de boletas;
- API REST con autenticación JWT;
- persistencia mediante JPA;
- documentación de APIs y pruebas.

Fuera del alcance: pasarela de pago real, facturación electrónica, envío físico,
notificaciones por correo y una aplicación móvil.

## 3. Usuarios y roles

| Rol | Permisos principales |
|---|---|
| Visitante | Consultar catálogo, buscar productos y ver detalle. |
| Cliente | Registrar cuenta, iniciar sesión, usar carrito y crear boletas. |
| Vendedor | Consultar productos y boletas; no puede administrar usuarios. |
| Administrador | Administrar productos y usuarios; consultar boletas. |

## 4. Requisitos funcionales

| ID | Requisito | Criterio de aceptación |
|---|---|---|
| RF-01 | Registrar usuarios | El formulario valida RUN, nombres, correo, contraseña, región, comuna y dirección. El backend crea una cuenta Cliente. |
| RF-02 | Iniciar sesión | El backend recibe correo y contraseña, verifica BCrypt y entrega access/refresh token. |
| RF-03 | Mantener sesión | React conserva tokens y perfil en `localStorage` y restaura la sesión al recargar. |
| RF-04 | Consultar catálogo | El sistema muestra productos y permite buscar por nombre/código y filtrar por categoría. |
| RF-05 | Gestionar productos | Administrador puede crear, editar, consultar y eliminar productos. |
| RF-06 | Gestionar usuarios | Administrador puede crear, editar, consultar y eliminar usuarios. |
| RF-07 | Gestionar carrito | El usuario puede agregar, quitar y cambiar cantidades; el subtotal se recalcula. |
| RF-08 | Crear boleta | Una compra válida crea la boleta, descuenta stock y muestra el resultado. |
| RF-09 | Restringir acceso | El frontend y backend aplican permisos por rol. |
| RF-10 | Renovar sesión | Ante 401, el frontend solicita un nuevo access token con el refresh token. |
| RF-11 | Consultar boletas | Administrador/Vendedor ven el listado; el detalle muestra productos, cantidades y totales. |

## 5. Requisitos no funcionales

| ID | Requisito |
|---|---|
| RN-01 | Frontend responsivo con React, Bootstrap y Vite. |
| RN-02 | Contraseñas almacenadas con BCrypt. |
| RN-03 | API protegida con Spring Security y JWT. |
| RN-04 | Respuestas JSON y códigos HTTP consistentes. |
| RN-05 | API documentada con OpenAPI/Swagger. |
| RN-06 | Validaciones visibles y específicas en los formularios. |
| RN-07 | Pruebas frontend con Vitest/Testing Library y pruebas backend con JUnit. |
| RN-08 | Errores de red y servidor mostrados sin exponer datos sensibles. |

## 6. Modelo de datos

### Entidades principales

- **Usuario:** id, RUN, nombres, apellidos, correo, password BCrypt, rol,
  región, comuna, dirección y estado activo.
- **Producto:** id, código, nombre, categoría, descripción, precio, stock,
  stock crítico e imagen.
- **Boleta:** id, usuario, fecha, total y unidades.
- **DetalleBoleta:** id, boleta, producto, cantidad, precio unitario y subtotal.
- **Categoría:** id y nombre.

### Relaciones

- Un Usuario puede tener muchas Boletas.
- Una Boleta pertenece a un Usuario.
- Una Boleta tiene muchos DetalleBoleta.
- Cada DetalleBoleta pertenece a una Boleta y a un Producto.
- Un Producto pertenece a una Categoría.

## 7. Restricciones y reglas de negocio

- Las contraseñas deben tener entre 4 y 100 caracteres en backend.
- El RUN se valida con dígito verificador.
- El correo debe ser único.
- El código de producto debe ser único.
- El stock no puede quedar negativo.
- La cantidad solicitada no puede superar el stock disponible.
- Un usuario no puede eliminarse a sí mismo.
- Las cuentas de Vendedor no pueden realizar compras.
- Los usuarios Administrador pueden gestionar productos y usuarios.

## 8. Matriz de trazabilidad

| Requisito | Frontend | Backend | Prueba |
|---|---|---|---|
| RF-01 | `Registro.jsx` | `UsuarioService.registrar` | `Registro.test.jsx` |
| RF-02 | `Login.jsx`, `auth.js` | `AuthService.login` | `Login.test.jsx`, `AuthServiceTest` |
| RF-03 | `sesion.js`, `App.jsx` | JWT refresh | `sesion.test.js`, `api.test.js` |
| RF-04 | `Productos.jsx`, `Catalogo.jsx` | `ProductoController` | `Productos.test.jsx` |
| RF-05 | `ProductosAdmin.jsx`, formularios | `ProductoService` | `AdminPaginas.test.jsx`, `AdminFormularios.test.jsx` |
| RF-06 | `UsuariosAdmin.jsx`, formulario | `UsuarioService` | `AdminPaginas.test.jsx`, `AdminFormularios.test.jsx` |
| RF-07 | `Carrito.jsx` | API de boletas | `Carrito.test.jsx` |
| RF-08 | `Carrito.jsx` | `BoletaService.crear` | `Carrito.test.jsx`, `BoletaServiceTest` |
| RF-09 | `RutaProtegida.jsx` | `SeguridadConfig` | `RutaProtegida.test.jsx` |
| RF-10 | `api.js` | `/auth/refresh` | `api.test.js` |
| RF-11 | `BoletasAdmin.jsx`, detalle | `BoletaController` | `AdminPaginas.test.jsx` |

## 9. Matriz de permisos

| Operación | Visitante | Cliente | Vendedor | Administrador |
|---|---:|---:|---:|---:|
| Consultar catálogo | Sí | Sí | Sí | Sí |
| Registrarse | Sí | - | - | - |
| Crear compra | No | Sí | No | Sí |
| Consultar boletas | No | Solo propias | Todas | Todas |
| Administrar productos | No | No | No | Sí |
| Administrar usuarios | No | No | No | Sí |
| Acceder a `/admin` | No | No | Sí | Sí |

## Anexo A. Casos de uso principales

### CU-01 Registrar cuenta

1. El visitante abre Registro.
2. Completa RUN, nombres, correo, contraseña, región, comuna y dirección.
3. El frontend valida los campos.
4. El backend valida disponibilidad y crea la cuenta con rol Cliente.
5. El sistema muestra éxito y redirige al login.

### CU-02 Iniciar sesión

1. El usuario ingresa correo y contraseña.
2. El backend busca el usuario y compara BCrypt.
3. Si es válido, entrega access y refresh token.
4. El frontend guarda la sesión y redirige según rol.

### CU-03 Realizar compra

1. El cliente agrega productos al carrito.
2. Ajusta cantidades y confirma.
3. El frontend envía las líneas a `POST /boletas`.
4. El backend valida stock y crea la boleta en una transacción.
5. El frontend muestra la boleta y vacía el carrito.

### CU-04 Administrar productos

1. El Administrador abre Productos.
2. Puede buscar, crear, editar o eliminar.
3. El backend aplica permisos y valida los datos.
4. El catálogo refleja el cambio.

## Anexo B. Criterios de aceptación generales

- El sistema responde con JSON.
- Los errores incluyen un mensaje comprensible.
- Las rutas protegidas responden 401/403 si no corresponde.
- Los formularios no envían datos inválidos.
- Las operaciones de compra son transaccionales.
- La sesión persiste al recargar.
- El diseño funciona en pantallas móviles y escritorio.

## Anexo C. Documentos relacionados

- [Manual de usuario](./manual-usuario.md)
- [Documentación de APIs](./documentacion-apis.md)
- [APIs e integración](./apis-integracion.md)
- [Cobertura de testing](./cobertura-testing.md)
