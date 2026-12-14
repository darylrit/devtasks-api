DevTasks — Project Context
Documento de continuidad técnica. Actualizarlo al cerrar etapas importantes y antes de trasladar el trabajo a otro chat.

1. Descripción y objetivo
DevTasks es una aplicación web para gestionar proyectos y tareas mediante una API REST y una interfaz React. Forma parte de un portfolio profesional orientado a oportunidades laborales de desarrollo de software, especialmente backend y full-stack.

Objetivos:
- API REST estructurada y mantenible.
- Persistencia con MySQL.
- Interfaz React conectada al backend.
- Buenas prácticas de arquitectura, validación y seguridad.
- Pruebas automatizadas y documentación Swagger.
- Preparación para Docker y posterior despliegue de una demo en hosting compatible con MySQL.
- Historial Git consistente.

2. Tecnologías y entorno
Backend
- Node.js 24.18.0; npm 11.16.0.
- Express, mysql2 3.26.1, Helmet y dotenv.
- MySQL Server 9.7.4.
- `node:test` y Supertest.
- Swagger.

Frontend
- React, JavaScript y Vite 8.4.1.
- React Router 8.5.3.
- Lucide React y CSS.

Herramientas
- Visual Studio Code, Git, GitHub, MySQL Server, PowerShell y navegador web.

3. Repositorio y entorno local
- GitHub: https://github.com/darylrit/devtasks-api
- Ruta local: `C:\Users\daryl\Documents\GitHub\devtasks-api`
- Rama: `main`; remoto: `origin`.
- El proyecto se trabaja actualmente en Windows. Dar comandos compatibles con PowerShell, salvo que el usuario indique otro entorno.
- El frontend está en `frontend/`.

4. Base de datos
- Base de desarrollo: `devtasks`.
- Usuario de aplicación: `devtasks_app`.
- Base de pruebas: `devtasks_test`.
- Motor: MySQL 9.7.4.
- La tabla `projects` contiene `id`, `name`, `description`, `status`, `created_at` y `updated_at`. `status` admite `active`, `completed` y `paused`.
- La tabla de tareas incluye identificador, proyecto asociado, título, descripción, estado, prioridad y fecha límite, entre otros campos.

La conexión utiliza `mysql2` y `caching_sha2_password`. Se configuró la clave pública RSA en `src/config/mysql-public-key.pem`; la clave privada permanece en la instalación de MySQL. `.env` está excluido por `.gitignore`.

Antes de modificar el esquema, inspeccionar la estructura SQL/migraciones reales. No asumir campos ni restricciones no verificadas. Nunca subir `.env`, contraseñas ni claves privadas.

5. Arquitectura y reglas del backend
El backend separa configuración, rutas, controladores, servicios, repositorios, middleware y validaciones. Archivos relevantes:
- `src/app.js`, `src/server.js`
- `src/config/database.js`
- `src/controllers/`
- `src/routes/`
- `src/services/`
- `src/repositories/`
- `src/middleware/`
- `src/validators/`

Funcionalidades implementadas:
- Endpoint de salud.
- CRUD de proyectos y tareas.
- Filtros de tareas y consulta de tareas por proyecto.
- Validaciones de entrada y manejo centralizado de errores.
- Helmet, Swagger y pruebas automatizadas.

Reglas de negocio
Estados de proyecto: `active`, `completed`, `paused`.
Estados de tarea: `pending`, `in_progress`, `completed`.

La sincronización del estado de proyecto considera sus tareas:
- Si todas están completadas, el proyecto pasa a `completed`.
- Si existe alguna pendiente o en progreso, pasa a `active`.
- Si no tiene tareas, conserva su estado actual.
- Al mover una tarea entre proyectos, se sincronizan ambos proyectos.
- Eliminar la última tarea completada no debe hacer que un proyecto pierda automáticamente su estado `completed`.

Estas reglas están implementadas y cubiertas por pruebas (`05f09ad`).

Fechas límite
- Zona horaria de negocio: `America/Montevideo`.
- Al crear una tarea se rechazan fechas anteriores al día actual.
- Al editar una tarea ya vencida, se permite modificar otros campos sin obligar a cambiar su fecha límite.

6. Pruebas automatizadas
Se utiliza `node:test` con Supertest. Archivo principal de integración de tareas: `tests/integration/tasks.test.js`. Las pruebas utilizan `devtasks_test`, separada de la base de desarrollo.

Última ejecución confirmada (13/12/2026):
- Comando: `npm test` desde la raíz.
- Suites: 2.
- Pruebas: 47.
- Aprobadas: 47.
- Fallidas: 0; omitidas: 0.

Se cubren CRUD, validaciones, fechas, estados, sincronización de proyectos, movimiento de tareas y eliminación. Algunos logs de errores esperados (rutas inexistentes, recursos no encontrados y respuestas 404) aparecen durante las pruebas; no representan fallos si el resumen final mantiene `fail 0`.

7. Arquitectura y funcionalidades del frontend
Frontend en `frontend/`. Archivos/carpetas relevantes:
- `frontend/src/App.jsx`
- `frontend/src/pages/`
- `frontend/src/components/`
- `frontend/src/services/`
- `frontend/src/styles/`

La comunicación con el backend se centraliza en `frontend/src/services/api.js`, con base `/api`.

Funcionalidades
Dashboard
- Estadísticas generales, proyectos recientes, tareas recientes y progreso (100% para proyectos completados).

Projects
- Listado, creación y edición de proyectos.
- Estados visuales.
- Tareas asociadas a cada tarjeta y resumen de tareas completadas y totales.

Tasks
- Listado, filtros, creación, edición y eliminación con confirmación.
- Prioridades y fechas límite (permitiendo conservar fecha vencida al editar).

Búsqueda global
- Busca proyectos y tareas.
- Ignora diferencias de acentuación.
- Permite navegar a la sección correspondiente.

Notificaciones
- Tareas vencidas, que vencen hoy, mañana y próximos vencimientos.
- Actualización después de crear, editar o eliminar tareas.

Sincronización de tareas
`frontend/src/services/task.service.js` emite el evento `devtasks:tasks-updated` después de operaciones exitosas de creación, edición y eliminación. Los componentes interesados escuchan ese evento para actualizar sus datos.

La eliminación desde la interfaz:
- Solicita confirmación.
- Llama a `deleteTask(id)`.
- Actualiza la lista local y conserva los filtros aplicados.
- Dispara el evento de actualización para los demás componentes.

8. Estado actual del desarrollo (13/12/2026)
Revisión frontend completada y validada
- Dashboard: revisión visual satisfactoria.
- Projects: tarjetas, textos, estados, tareas, contadores, botones y formularios revisados.
- Tasks: funcionalidades comprobadas. Se detectó desalineación horizontal de contenidos respecto de encabezados en tamaños menores; se corrigió en `frontend/src/styles/dashboard.css` usando tracks `minmax(0, ...)` en CSS Grid. El usuario confirmó que ahora funciona correctamente.
- Notificaciones: icono, contador, panel, categorías y límites visuales revisados.
- Consola del navegador: no se observaron errores; el único mensaje reportado fue la sugerencia informativa de React DevTools.
- Network: respuestas 200, 201, 204 y 304 observadas; sin respuestas fallidas reportadas.
- Responsive: la tabla quedó alineada tras la corrección CSS.

Validaciones recientes (13/12/2026)
Backend
- `npm test`: 47/47 aprobadas, 0 fallidas.

Frontend
- `npm run build` ejecutado desde `frontend/`.
- Vite 8.4.1: 2305 módulos transformados.
- Build completado correctamente, sin errores reportados.
- Tamaños observados: CSS 19.60 kB (gzip 4.33 kB), JS 298.64 kB (gzip 92.03 kB).

Pendiente
- Completar/revisar la sección Configuración del frontend. Antes de implementar, inspeccionar la ruta/componente actual, navegación, layout y estilos existentes. No inventar opciones ni agregar configuraciones que no tengan sentido para la arquitectura actual (por ejemplo, no asumir cuentas/autenticación si no existen).
- Registrar en Git la actualización de documentación de esta etapa y verificar sincronización con `origin/main`.

9. Estado Git y commits publicados
Últimos commits publicados en `origin/main`:
- `cdcd966` — `feat: add task due date notifications panel`
- `488de69` — `feat: add task deletion, project task summaries, and responsive table layout`
- `05f09ad` — `feat: sync project status with tasks and validate due dates`
- `b029db3` — `feat: add global project and task search`

`CHANGELOG.md` y `PROJECT_CONTEXT.md` fueron actualizados con estos hashes reales y quedan pendientes de su commit de documentación.

10. Procedimiento Git obligatorio
Para cada avance funcional importante:
1. Implementar.
2. Probar.
3. Validar manualmente cuando corresponda.
4. Ejecutar `git status`.
5. Revisar `git diff` y archivos nuevos.
6. Preparar solamente archivos/cambios revisados.
7. Crear un commit descriptivo.
8. Hacer `git push origin main` y comprobar el resultado.
9. Actualizar `PROJECT_CONTEXT.md` y `CHANGELOG.md` con el hash real.

Convenciones: `feat:`, `fix:`, `test:`, `refactor:`, `docs:`, `style:`, `chore:`.

No subir `.env`, secretos, claves privadas, `node_modules` ni temporales. No crear commits de funcionalidades sin validar. Git debe formar parte de cada etapa; no dejarlo para el final.

11. Roadmap
Orden acordado:
1. Cerrar revisión frontend, incluyendo Configuración.
2. Organizar y registrar los cambios frontend/backend pendientes en Git.
3. Revisión de seguridad y validaciones del backend.
4. Revisión de Swagger.
5. Docker.
6. Preparar la ejecución integrada frontend/backend.
7. Preparar demo.
8. Elegir hosting gratuito compatible con MySQL, procurando no alterar innecesariamente la configuración interna.

No empezar Docker ni despliegue antes de cerrar frontend, revisión backend, Swagger y registro de Git.

12. Forma de trabajo esperada
- Explicar en español, paso a paso, con enfoque didáctico de mentor técnico.
- Dar rutas exactas y comandos PowerShell.
- Inspeccionar el código actual antes de proponer modificaciones.
- Preferir cambios mínimos; no reemplazar archivos enteros sin necesidad.
- Explicar qué hace cada cambio y por qué.
- No repetir funcionalidades ya validadas ni asumir resultados no comprobados.
- Avanzar una tarea a la vez y esperar validación antes de pasar a la siguiente.
- Incluir revisión, commit y push en cada hito importante.

13. Próximo paso concreto
1. Confirmar la actualización de `CHANGELOG.md` y `PROJECT_CONTEXT.md` y realizar su commit + push.
2. Inspeccionar la sección Configuración existente (componente, ruta, navegación y CSS) antes de decidir su implementación.
