# Guía de Archivos del Proyecto: ¿Qué hace cada parte? 📂

Este documento sirve como mapa para que entiendas la estructura del proyecto y sepas qué función cumple cada archivo dentro del sistema.

---

## 1. Raíz del Proyecto (Carpeta Principal)

* **`package.json`**: Es el archivo de configuración general. Define el nombre del proyecto y, lo más importante, los **scripts globales**. Contiene el comando `npm run install-all` (para instalar las dependencias de frontend y backend juntas) y `npm run dev` (que usa la librería `concurrently` para prender el cliente y el servidor al mismo tiempo).
* **`README.md`**: El manual de instrucciones básico. Explica los requisitos del sistema, cómo instalarlo, cómo correrlo y qué usuarios usar para probar las interfaces.
* **`explicacion_archivos.md`**: Este archivo explicativo que estás leyendo ahora.

---

## 2. El Backend (Servidor de Datos)

Ubicado dentro de la carpeta `/backend`. Es el "cerebro" que procesa la lógica del negocio, maneja la seguridad y guarda la información.

* **`backend/package.json`**: Define la información del servidor Node.js y sus dos dependencias principales:
  * `express`: El framework para construir la API (rutas y endpoints).
  * `cors`: Un middleware de seguridad indispensable que le da permiso al Frontend (puerto 5173) de comunicarse con el Backend (puerto 5000).
  * `nodemon` (en herramientas de desarrollo): Reinicia el servidor automáticamente cada vez que los chicos editan el código.
* **`backend/server.js`**: **Es el corazón del backend.** Aquí dentro ocurre todo lo siguiente:
  * Lee y escribe los datos en el archivo JSON.
  * Define los endpoints REST (`/api/login`, `/api/paquetes`, `/api/ventas`).
  * Simula el delay de pago de 2 segundos mediante una promesa de JavaScript (`setTimeout`).
* **`backend/database.json`**: Hace las veces de nuestra **Base de Datos**. Es un archivo de texto plano en formato JSON que guarda cuatro arreglos clave: `usuarios`, `paquetes`, `ventas` y `detalle_ventas`. Los chicos pueden abrirlo para ver cómo se cargan las compras en tiempo real.

---

## 3. El Frontend (Interfaz de Usuario)

Ubicado dentro de la carpeta `/frontend`. Es la parte visual con la que interactúan tanto el cliente final como el vendedor.

* **`frontend/package.json`**: Contiene la configuración de **Vite** (el entorno de desarrollo rápido) y las dependencias de **React** (`react` y `react-dom`).
* **`frontend/vite.config.js`**: Archivo de configuración interna de Vite. Simplemente le indica al sistema que debe compilar y procesar la sintaxis de React (`JSX`).
* **`frontend/index.html`**: Es el punto de partida visual de la aplicación. Contiene el contenedor base `<div id="root"></div>` donde React va a inyectar las pantallas, y carga la fuente moderna **Outfit** desde Google Fonts.
* **`frontend/src/main.jsx`**: Es el cable conector. Toma el componente principal de React (`App.jsx`) y lo monta dentro del contenedor `#root` del archivo HTML.

### El Código de Interfaz y Lógica del Cliente:
* **`frontend/src/App.jsx`**: **Es el archivo más importante del Frontend.** Para simplificar el entendimiento de los alumnos, unificamos la lógica en este archivo. Contiene:
  * **Control de Vistas (Enrutador Simple):** Mediante una variable de estado (`view`), decide si renderiza la pantalla de Login, la interfaz del Cliente o el Panel de Ventas del Administrador.
  * **Lógica del Carrito:** Funciones para añadir paquetes, sumar cantidades (`+`/`-`), calcular totales y vaciarlo tras una compra exitosa.
  * **Conectividad (Fetch):** Todas las funciones asíncronas para pedirle información al backend (ej: enviar usuario/clave, mandar la orden de compra, pedir la lista de paquetes o dar de alta uno nuevo).
* **`frontend/src/index.css`**: Contiene todo el diseño de estilos. Define una paleta de colores coherente y moderna (los azules y rojos de Despegar), variables de CSS, animaciones para los botones, sombras para las tarjetas de viajes, transiciones suaves y un diseño responsivo para que se vea bien en celulares y computadoras.
