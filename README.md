
# TodoTienda - Proyecto PA4

## 1. Descripción

TodoTienda es una aplicación web de comercio electrónico orientada a la venta de productos tecnológicos. Permite a los clientes registrarse, iniciar sesión, consultar productos, agregarlos al carrito y realizar pedidos.

También cuenta con un panel administrativo para gestionar productos, consultar estadísticas y administrar los pedidos.

El proyecto utiliza Angular y Next.js como interfaces web, conectadas a un mismo backend y base de datos.

## 2. Tecnologías utilizadas

- Angular y TypeScript.
- React y Next.js.
- JavaScript y TypeScript.
- Node.js y Express.
- MongoDB y Mongoose.
- JWT y bcrypt.
- Context API y localStorage.
- CSS.

## 3. Estructura del proyecto

- `backend/`: servidor, API REST, modelos y rutas.
- `todotienda/`: aplicación administrativa desarrollada en Angular.
- `frontend-nextjs/`: tienda virtual desarrollada con Next.js.
- `README.md`: documentación del proyecto.

## 4. Funcionalidades

### Cliente
- Registro e inicio de sesión.
- Consulta de productos.
- Búsqueda y filtrado por categorías.
- Carrito de compras.
- Registro de pedidos.
- Consulta del historial de pedidos.
- Cierre de sesión.

### Administrador
- Inicio de sesión con rol de administrador.
- Panel administrativo.
- Consulta de estadísticas.
- Registro, edición y eliminación de productos.
- Consulta de pedidos.
- Actualización del estado de los pedidos.

## 5. Instalación y ejecución

Antes de iniciar el proyecto, se debe tener instalado Node.js, npm y MongoDB.

### Backend

1. Ingresar a la carpeta `backend`.
2. Ejecutar:

   `npm install`

3. Configurar las variables de entorno utilizando `.env.example` como referencia y crear el archivo `.env`.
4. Iniciar el servidor:

   `npm run dev`

El backend se ejecuta en:

`http://localhost:3000`

### Angular

1. Ingresar a la carpeta `todotienda`.
2. Instalar las dependencias:

   `npm install`

3. Iniciar la aplicación:

   `ng serve`

La aplicación administrativa se ejecuta en:

`http://localhost:4200`

### Next.js

1. Ingresar a la carpeta `frontend-nextjs`.
2. Instalar las dependencias:

   `npm install`

3. Iniciar la tienda virtual:

   `npm run dev -- -p 3001`

La tienda virtual se ejecuta en:

`http://localhost:3001`

## 6. Base de datos

La aplicación utiliza MongoDB para almacenar la información de usuarios, productos y pedidos.

Angular y Next.js utilizan el mismo backend para consultar y gestionar la información.

## 7. Seguridad

- Autenticación mediante JWT.
- Protección de contraseñas con bcrypt.
- Control de acceso según el rol del usuario.
- Rutas protegidas para operaciones administrativas.
- Uso de cookies HttpOnly para la sesión compartida.

## 8. Repositorio

Proyecto desarrollado como parte del trabajo académico PA4.

GitHub: https://github.com/ale951345/TodoTienda-PA4
