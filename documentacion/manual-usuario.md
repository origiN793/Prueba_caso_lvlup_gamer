# Manual de Usuario

## Catálogo
1. Abra el sitio y seleccione **Productos**.
2. Use el buscador o el filtro de categoría.
3. Abra un producto para ver su detalle.

## Carrito
1. Pulse **Agregar al carrito** en el catálogo o detalle.
2. Abra el carrito mediante el icono superior.
3. Cambie cantidades o quite productos.
4. Inicie sesión y pulse **Pagar**.

## Registro e inicio de sesión
1. Seleccione **Registrarse**, complete todos los campos y acepte los términos.
2. Tras registrarse, seleccione **Iniciar sesión**.
3. La sesión se conserva al recargar la página.

## Administración
Solo usuarios Administrador o Vendedor pueden ingresar a `/admin`.
- Administrador: dashboard, productos, usuarios y boletas.
- Vendedor: consulta productos y boletas.

## Solución de problemas
- Error 401/403: vuelva a iniciar sesión o use una cuenta con permisos suficientes.
- Backend no disponible: confirme que Spring Boot ejecuta en el puerto 8082.
- Frontend no disponible: ejecute `npm run dev` en `tienda-react`.
