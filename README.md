# Proyecto Base: Venta de Paquetes Turísticos ✈️

¡Bienvenido al código base para la **Olimpíada de Programación**! Este es un proyecto simplificado de comercio electrónico para agencias de viajes, inspirado en la sección de paquetes de **Despegar**.

El objetivo de esta plantilla es mostrar cómo estructurar y conectar una aplicación full-stack usando **React (Vite)** en el Frontend y **Node.js (Express)** en el Backend, simulando una base de datos relacional mediante un archivo JSON local.

---

## 📁 Estructura General del Proyecto

```text
travel-packages/
├── package.json               # Configuración raíz para correr backend y frontend juntos
├── README.md                  # Este archivo instructivo
├── backend/
│   ├── package.json           # Dependencias backend (express, cors, nodemon)
│   ├── server.js              # Servidor Express, API endpoints y lógica de BD JSON
│   └── database.json          # Archivo de Base de Datos JSON (autocreado al iniciar)
└── frontend/
    ├── package.json           # Dependencias frontend (react, vite)
    ├── index.html             # HTML principal (Vite entrypoint)
    ├── vite.config.js         # Configuración del empaquetador Vite
    └── src/
        ├── main.jsx           # Entrada de React
        ├── App.jsx            # Lógica completa (Login, Catálogo, Carrito, Admin)
        └── index.css          # Estilos CSS puros inspirados en Despegar
```

---

## 🛠️ Requisitos de Instalación

1. Asegúrate de tener instalado **[Node.js](https://nodejs.org/)** (se recomienda versión 18 o superior).
2. Abre tu terminal favorita en la carpeta raíz del proyecto (`travel-packages`).
3. Instala todas las dependencias necesarias de una sola vez ejecutando el siguiente comando:
   ```bash
   npm run install-all
   ```
   *(Este comando instalará las dependencias de la raíz, del backend y del frontend automáticamente).*

---

## 🚀 Cómo Ejecutar el Proyecto

Para iniciar el entorno de desarrollo concurrente (cliente y servidor corriendo al mismo tiempo), ejecuta en la carpeta raíz:

```bash
npm run dev
```

Una vez ejecutado, tendrás accesibles:
* 🌐 **Interfaz de Usuario (Frontend):** [http://localhost:5173](http://localhost:5173)
* ⚙️ **Servidor de API (Backend):** [http://localhost:5000](http://localhost:5000)

---

## 🔑 Credenciales para Probar el Sistema

La base de datos se inicializa y siembra automáticamente en `backend/database.json`. Podés iniciar sesión con las siguientes cuentas de prueba:

| Usuario | Contraseña | Rol | ¿Qué podés hacer? |
| :--- | :--- | :--- | :--- |
| `cliente@test.com` | `user123` | **Cliente** | Buscar paquetes, añadir al carrito, procesar compra con pago simulado (espera de 2 seg). |
| `vendedor@test.com` | `admin123` | **Vendedor** | Cargar nuevos paquetes al catálogo, auditar compras de clientes, marcar órdenes como "entregadas" o "anuladas". |

---

## 🎓 Aspectos Técnicos Destacados para Estudiantes

* **Base de Datos JSON Integrada:** Para evitar errores de instalación de bases de datos locales (como MySQL o SQLite que a veces fallan al compilar dependencias C++ en Windows), utilizamos un archivo `database.json` para persistir la información. Su estructura emula tablas relacionales tradicionales.
* **Componente React Unificado:** La lógica del frontend se encuentra en `frontend/src/App.jsx`. Es un excelente punto de partida para estudiar el uso de `useState`, `useEffect` y llamadas fetch a APIs REST sin la complejidad de añadir enrutadores pesados.
* **Estilos CSS Puros:** Diseñado sin librerías ni frameworks de CSS (como Bootstrap o Tailwind) para que practiques y entiendas a fondo las reglas de flexbox, grids, posicionamiento y animaciones nativas.
