# DevTasks

Aplicación web **full-stack** para la gestión de proyectos y tareas, diseñada con una arquitectura en capas que separa claramente la interfaz de usuario, el enrutamiento HTTP, la validación, la lógica de dominio y la persistencia en **PostgreSQL (Neon)**.

- **Frontend (Static Site en Render):** https://devtasks-frontend-ocz8.onrender.com
- **Backend (API REST en Render):** https://devtasks-api-tacs.onrender.com/api
- **Documentación interactiva (Swagger):** https://devtasks-api-tacs.onrender.com/api-docs
- **Base de datos:** PostgreSQL gestionada en **Neon**

---

## Arquitectura del sistema

El proyecto está organizado como un repositorio único dividido en dos grandes bloques: el **frontend web** (React + Vite) y el **backend REST** (Node.js + Express) con separación por responsabilidades.

```text
Usuario
  │
  ▼
[ Web Frontend (React + Vite) ]
  App.jsx (routing)
    ├── MainLayout.jsx ── Header.jsx ── GlobalSearch.jsx / NotificationPanel.jsx
    ├── Dashboard.jsx / Projects.jsx / Tasks.jsx
    └── Settings.jsx
          │
          ▼
    project.service.js / task.service.js ── api.js (HTTP client)
          │
          │  Peticiones HTTP (VITE_API_URL)
          ▼
[ API Interface (Node.js + Express) ]
  app.js
    ├── swagger.js (/api-docs)
    ├── error.middleware.js
    ├── health.routes.js ── health.controller.js
    ├── project.routes.js ── project.validator.js ── project.controller.js
    └── task.routes.js    ── task.validator.js    ── task.controller.js
          │
          ▼
[ Project & Task Domain ]
  project.service.js / task.service.js (sincronización de estado con proyectos)
          │
          ▼
[ Runtime & Persistence (PostgreSQL / Neon) ]
  project.repository.js / task.repository.js
    ├── database.js (pool de conexiones)
    └── schema.sql (esquema PostgreSQL)
```

### Flujo por capas

1. **Web Frontend (`frontend/`):** Gestiona el enrutamiento con `App.jsx`, el layout principal con búsqueda global y panel de notificaciones, y las vistas (`Dashboard`, `Projects`, `Tasks`, `Settings`). Toda comunicación con el servidor se centraliza en `api.js` mediante `project.service.js` y `task.service.js`.
2. **API Interface:** `app.js` monta las rutas de proyectos, tareas y salud, sirve la documentación Swagger (`swagger.js`) y centraliza el manejo de errores (`error.middleware.js`). Cada ruta valida la entrada con su validador (`project.validator.js`, `task.validator.js`) antes de delegar en el controlador correspondiente.
3. **Dominio (Services):** `project.service.js` y `task.service.js` encapsulan las reglas de negocio, incluyendo la sincronización del estado entre tareas y su proyecto padre.
4. **Persistencia (Repositories & DB):** `project.repository.js` y `task.repository.js` ejecutan las consultas SQL parametrizadas a través del pool de conexiones definido en `database.js`, siguiendo la estructura de `schema.sql`.

---

## Funcionalidades principales

- **Dashboard en tiempo real:** Resumen de totales (proyectos, tareas completadas, en progreso, pendientes y total), cálculo dinámico del progreso por proyecto y listado de elementos recientes.
- **Gestión de proyectos:** Creación y edición de proyectos con estados (`active`, `completed`, `paused`), vista de tareas asociadas y barra de progreso.
- **Gestión de tareas:** Alta, edición, eliminación y filtrado combinado por proyecto, estado (`pending`, `in_progress`, `completed`), prioridad (`low`, `medium`, `high`) y fecha límite.
- **Búsqueda global y notificaciones:** Búsqueda rápida de proyectos/tareas desde el encabezado (`GlobalSearch.jsx`) y alertas de vencimiento (`NotificationPanel.jsx`).
- **Configuración y diagnóstico:** Selector de tema claro/oscuro persistido en `localStorage` y verificación en vivo del estado de la API (`GET /api/health`).
- **Documentación OpenAPI:** Explorador interactivo disponible en `/api-docs` generado con `swagger.js`.

---

## Endpoints de la API REST

Base URL en producción: `https://devtasks-api-tacs.onrender.com/api`

### Salud y documentación

| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Verifica el estado del servidor y la conexión a PostgreSQL. |
| `GET` | `/api-docs` | Documentación interactiva Swagger (raíz del servidor). |

### Proyectos

| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| `GET` | `/api/projects` | Obtiene el listado completo de proyectos. |
| `GET` | `/api/projects/:id` | Obtiene el detalle de un proyecto por su ID. |
| `POST` | `/api/projects` | Crea un nuevo proyecto (`name`, `description`, `status`). |
| `PUT` | `/api/projects/:id` | Actualiza un proyecto existente. |
| `DELETE` | `/api/projects/:id` | Elimina un proyecto por su ID. |
| `GET` | `/api/projects/:projectId/tasks` | Obtiene todas las tareas asociadas a un proyecto específico. |

### Tareas

| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| `GET` | `/api/tasks` | Lista todas las tareas. Admite filtros por query params: `project_id`, `status` y `priority`. |
| `GET` | `/api/tasks/:id` | Obtiene el detalle de una tarea por su ID. |
| `POST` | `/api/tasks` | Crea una nueva tarea (`title`, `description`, `project_id`, `priority`, `status`, `due_date`). |
| `PUT` | `/api/tasks/:id` | Actualiza una tarea existente. |
| `DELETE` | `/api/tasks/:id` | Elimina una tarea por su ID. |

---

## Tecnologías utilizadas

- **Frontend:** React 19, Vite 8, React Router 8, Lucide React.
- **Backend:** Node.js, Express, Swagger (`swagger.js`).
- **Base de datos:** PostgreSQL alojada en Neon.
- **Despliegue:** Render (Static Site para `frontend/` y Web Service para `devtasks-api`).

---

## Ejecución en entorno local

### 1. Clonar el repositorio

```bash
git clone [https://github.com/darylrit/devtasks-api.git](https://github.com/darylrit/devtasks-api.git)
cd devtasks-api
```

### 2. Backend

1. Instala las dependencias en la raíz del proyecto:
   ```bash
   npm install
   ```
2. Configura tus variables de entorno (conexión a PostgreSQL / Neon, puerto y `CORS_ORIGIN`).
3. Ejecuta el esquema `schema.sql` en tu base de datos PostgreSQL si es una instancia nueva.
4. Inicia el servidor de Express (por defecto en `http://localhost:3000`).

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

En desarrollo local, `vite.config.js` incluye un proxy de `/api` hacia `http://localhost:3000`. Si deseas apuntar el frontend local directamente a la API desplegada, define en `frontend/.env`:

```env
VITE_API_URL=[https://devtasks-api-tacs.onrender.com/api](https://devtasks-api-tacs.onrender.com/api)
```

---

## Variables de entorno en producción

- **Static Site (`frontend/` — URL pública: https://devtasks-frontend-ocz8.onrender.com):**
  - `VITE_API_URL=https://devtasks-api-tacs.onrender.com/api` *(apunta al backend)*
- **Backend (`devtasks-api` — URL base de API: https://devtasks-api-tacs.onrender.com/api):**
  - `CORS_ORIGIN=https://devtasks-frontend-ocz8.onrender.com` *(habilita el origen del frontend)*
  - Variables de conexión a PostgreSQL en Neon.
