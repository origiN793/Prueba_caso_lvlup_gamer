# Manual de Usuario - Level-Up Gamer

## 1. Objetivo

Este manual explica cómo usar la tienda Level-Up Gamer según el rol de cada
usuario: visitante, cliente, vendedor y administrador.

## 2. Requisitos previos

- Navegador moderno: Chrome, Edge o Firefox.
- Frontend ejecutándose con `npm run dev`.
- Backend Spring Boot ejecutándose en el puerto 8082.
- Configuración `VITE_API_URL` apuntando al backend.

## 3. Iniciar el sistema

```bash
cd tienda-react
npm install
npm run dev
```

El frontend muestra una URL local, normalmente `http://localhost:5173`.

## 4. Navegación pública

### Consultar productos

1. Abra la página principal.
2. Seleccione **Productos**.
3. Use el buscador por nombre o código.
4. Use el filtro de categoría.
5. Abra un producto para ver detalle, precio, descripción y stock.

### Registro

1. Seleccione **Registrarse**.
2. Complete RUN, nombre, apellidos, correo, contraseña, región, comuna y dirección.
3. Acepte los términos.
4. Pulse **Registrar**.
5. Si los datos son válidos, será redirigido al login.

Las validaciones muestran mensajes junto al campo incorrecto.

### Inicio de sesión

1. Seleccione **Iniciar sesión**.
2. Ingrese correo y contraseña.
3. Pulse **Iniciar sesión**.
4. Según el rol, el sistema redirige al catálogo o al panel administrativo.

La sesión se conserva al recargar la página.

## 5. Uso del carrito

1. Pulse **Agregar al carrito** en catálogo o detalle.
2. Abra el carrito con el icono superior.
3. Cambie cantidades con `+` y `-`.
4. Quite productos cuando corresponda.
5. Revise subtotal y disponibilidad.
6. Inicie sesión si aún no lo ha hecho.
7. Pulse **Pagar**.

Una compra válida muestra el número de boleta, unidades y total. Si falla, el
carrito se conserva y aparece el mensaje de error.

## 6. Panel administrativo

El acceso requiere una cuenta Administrador o Vendedor.

### Administrador

Puede:

- consultar métricas;
- crear, editar y eliminar productos;
- crear, editar y eliminar usuarios;
- consultar boletas y su detalle.

### Vendedor

Puede:

- consultar productos;
- consultar boletas y su detalle;
- no puede administrar usuarios ni crear compras.

## 7. Gestión de productos

1. Ingrese a `/admin/productos`.
2. Use el buscador por nombre o código.
3. Para crear: pulse **Nuevo producto** y complete código, nombre, precio,
   stock y categoría.
4. Para editar: pulse **Editar**.
5. Para eliminar: pulse **Eliminar** y confirme.

## 8. Gestión de usuarios

1. Ingrese a `/admin/usuarios`.
2. Pulse **Nuevo usuario** para crear una cuenta.
3. Complete RUN, nombres, correo, contraseña, rol, región, comuna y dirección.
4. Para editar, deje la contraseña vacía si desea conservar la actual.
5. Para eliminar, confirme la acción.

## 9. Consulta de boletas

1. Ingrese a `/admin/boletas`.
2. Seleccione una boleta.
3. Revise fecha, cliente, productos, cantidades, precios y total.

## 10. Roles de prueba

Las cuentas deben existir en el backend externo:

- Administrador: `javiera.munoz@duoc.cl`
- Vendedor: `matias.contreras@gmail.com`
- Cliente: `fernanda.lopez@gmail.com`

Las contraseñas se administran en el backend y no se almacenan en el frontend.

## 11. Solución de problemas

| Problema | Acción |
|---|---|
| No hay conexión | Verifique que Spring Boot esté activo en el puerto 8082. |
| Error 401 | Inicie sesión nuevamente. |
| Error 403 | Use una cuenta con permisos suficientes. |
| Producto sin stock | Ajuste cantidad o seleccione otro producto. |
| Contraseña incorrecta | Revise correo y contraseña. |
| Página administrativa inaccesible | Confirme que la cuenta sea Administrador o Vendedor. |

## 12. Seguridad

- No comparta access tokens ni refresh tokens.
- Cierre sesión al terminar en equipos compartidos.
- No use contraseñas reales de prueba.
- Las contraseñas se comparan con BCrypt en el backend.
