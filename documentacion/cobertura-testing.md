# Documento de Cobertura de Testing

## Frontend
Herramientas: Vitest 5, Testing Library y V8 Coverage.

Comandos:
```bash
npm run test:ejecutar
npm run test:cobertura
```

Cobertura generada en `tienda-react/coverage/index.html`.

Resultado real del comando `npm run test:cobertura`:

- 25 archivos de prueba.
- 143 pruebas aprobadas.
- Statements: 79.95%.
- Branches: 66.06%.
- Functions: 77.94%.
- Lines: 82.13%.

Casos cubiertos: validaciones de formularios, RUN, formato de precios, roles,
sesión, servicios/interceptores, login, registro, carrito, catálogo, contacto,
encabezado, rutas protegidas, páginas administrativas, formularios administrativos
y detalle de producto.

También se cubre el pago exitoso y el rechazo del servidor al crear una boleta,
así como el rechazo de credenciales incorrectas en el login.

## Backend
El backend externo no está incluido en este repositorio. Debe cubrir sus
controladores, servicios y repositorios con pruebas JUnit/Spring Boot y conservar
el informe de cobertura del repositorio backend como parte del entregable.

Para confirmar la corrección de autenticación, el backend debe comprobar
la contraseña con BCrypt y contar con pruebas de contraseña correcta e incorrecta.

Verificación realizada sobre el backend externo:

- 24 pruebas JUnit aprobadas.
- `AuthServiceTest` verifica credenciales correctas, contraseña incorrecta,
  correo inexistente y usuario desactivado.
- `UsuarioServiceTest` verifica que la contraseña guardada no sea texto plano
  y que BCrypt pueda compararla.
