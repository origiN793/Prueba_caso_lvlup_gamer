# Level-Up Gamer

Proyecto semestral DSY1104. El frontend oficial es la aplicación React en
`tienda-react/`; el HTML estático de la raíz se conserva como referencia del
proyecto anterior y no debe usarse como frontend principal.

## Componentes

- Frontend oficial React: `tienda-react/`
- Frontend estático antiguo: páginas `/*.html`, `admin/`, `css/` y `js/`
- Documentación: `documentacion/`

## Instalar y ejecutar React

```bash
cd tienda-react
npm install
npm run dev
```

La aplicación queda disponible en la URL que muestra Vite. Para consumir la API,
configure `VITE_API_URL` con la URL del backend externo. El valor predeterminado
es `http://localhost:8082/api/v1`.

## Probar

```bash
cd tienda-react
npm run test:ejecutar
npm run test:cobertura
```

El reporte HTML se genera en `tienda-react/coverage/index.html`.

## Usuarios de prueba por rol

Los usuarios se cargan en el backend externo. Las cuentas de referencia son:

- Administrador: `javiera.munoz@duoc.cl`
- Vendedor: `matias.contreras@gmail.com`
- Cliente: `fernanda.lopez@gmail.com`

La contraseña corresponde a la definida al crear cada usuario en el backend.
El frontend no almacena contraseñas de prueba.

## Backend externo

Este repositorio contiene solo el frontend. El backend Spring Boot debe ejecutarse
desde su repositorio separado y exponerse en la URL indicada por `VITE_API_URL`.
