# Especificación de Requisitos de Software (ERS)

## 1. Propósito
Level-Up Gamer es una tienda online chilena para videojuegos, consolas, computadores y accesorios.

## 2. Usuarios
- Cliente: navega el catálogo, gestiona su carrito y crea boletas.
- Vendedor: consulta productos y boletas.
- Administrador: administra productos y usuarios y consulta boletas.

## 3. Requisitos funcionales
RF-01. Registrar usuarios con RUN, nombres, correo, contraseña, región, comuna y dirección.
RF-02. Iniciar sesión y emitir access token y refresh token JWT.
RF-03. Mantener la sesión al recargar la página.
RF-04. Mostrar, buscar y filtrar productos.
RF-05. Crear, editar, consultar y eliminar productos.
RF-06. Crear, editar, consultar y eliminar usuarios.
RF-07. Agregar productos al carrito y calcular totales.
RF-08. Crear boletas, descontar stock y controlar cantidades.
RF-09. Restringir operaciones según rol.

## 4. Requisitos no funcionales
RN-01. El frontend será responsivo con Bootstrap.
RN-02. Las contraseñas se almacenarán con BCrypt.
RN-03. Los endpoints estarán protegidos con Spring Security y JWT.
RN-04. La API se documentará con OpenAPI/Swagger.
RN-05. Las operaciones se responderán mediante JSON y códigos HTTP.

## 5. Modelo de datos
- Usuario: datos personales, credenciales y rol.
- Producto: código, nombre, categoría, descripción, precio, stock e imagen.
- Boleta: usuario, fecha, total y unidades.
- DetalleBoleta: producto, cantidad y precio unitario.
