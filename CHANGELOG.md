DevTasks — Changelog
Todos los cambios relevantes del proyecto se documentan en este archivo.

Formato basado en Keep a Changelog.

[Unreleased]

Added
- Panel de notificaciones de tareas (`cdcd966`).
- Notificaciones para tareas vencidas, que vencen hoy, mañana y próximos vencimientos (`cdcd966`).
- Visualización de tareas asociadas a cada tarjeta de proyecto (`488de69`).
- Resumen de tareas completadas y totales dentro de las tarjetas (`488de69`).
- Visualización de fechas límite en la tabla de tareas (`488de69`).
- Funcionalidad de eliminación de tareas desde el frontend (`488de69`).
- Confirmación antes de eliminar una tarea (`488de69`).
- Sincronización automática del estado de proyectos según el estado de sus tareas y al mover tareas entre proyectos (`05f09ad`).
- Validación de fecha límite (`due_date`) en creación de tareas usando zona horaria `America/Montevideo` (`05f09ad`).
- Pruebas de integración para validación de fechas límite y sincronización automática de estado de proyectos (`05f09ad`).

Changed
- Actualización automática de las tarjetas de proyectos después de crear, editar o eliminar tareas (`488de69`, `cdcd966`).
- Actualización automática de las notificaciones después de modificar tareas (`cdcd966`).
- Conservación de los filtros de tareas después de las operaciones correspondientes (`488de69`).
- Cálculo de progreso al 100% para proyectos completados en el Dashboard (`488de69`).
- Corrección de la alineación de las columnas de la tabla de tareas en diferentes resoluciones mediante CSS Grid con `minmax(0, ...)` (`488de69`).

Tested
- Creación y edición de tareas.
- Eliminación de tareas.
- Cancelación de la confirmación de eliminación.
- Eliminación con filtros activos.
- Actualización de tarjetas de proyectos.
- Actualización de notificaciones.
- Visualización de prioridades y fechas límite.
- Sincronización de estados y contadores de proyectos.
- Revisión visual de Dashboard, Projects, Tasks y Notificaciones.
- Revisión responsive: alineación de la tabla corregida y confirmada visualmente.
- `npm test`: 47 pruebas aprobadas, 0 fallidas (13/12/2026).
- `npm run build` en `frontend/`: compilación de producción exitosa con Vite 8.4.1 (13/12/2026).

Pending
- Inspeccionar y completar la sección de Configuración del frontend.
- Registrar en Git la actualización de `CHANGELOG.md` y `PROJECT_CONTEXT.md` con los hashes reales de los commits publicados.

Historial de commits conocidos
- `cdcd966` — feat: add task due date notifications panel (publicado en `origin/main`)
- `488de69` — feat: add task deletion, project task summaries, and responsive table layout (publicado en `origin/main`)
- `05f09ad` — feat: sync project status with tasks and validate due dates (publicado en `origin/main`)
- `b029db3` — feat: add global project and task search (publicado en `origin/main`)
- `3a9d3fa` — feat: add tasks API and integration tests

Política de registro de cambios
Cada avance importante debe seguir este procedimiento:
1. Implementar.
2. Probar.
3. Validar manualmente cuando corresponda.
4. Ejecutar `git status`.
5. Revisar `git diff` y archivos nuevos.
6. Preparar solamente archivos/cambios revisados.
7. Crear un commit descriptivo.
8. Hacer `git push origin main` y comprobar el resultado.
9. Actualizar `PROJECT_CONTEXT.md` y `CHANGELOG.md` con el hash real.

Los cambios que todavía no tengan commit permanecen en `[Unreleased]`.

No se debe inventar una referencia de commit ni marcar como publicada una funcionalidad que todavía no fue registrada en el repositorio.

Versiones futuras
Cuando el proyecto tenga una versión estable preparada para publicar, se podrán agrupar los cambios bajo versiones como:
- 1.0.0 — Primera versión estable.
- 1.1.0 — Nuevas funcionalidades.
- 1.1.1 — Correcciones.
La numeración se decidirá cuando corresponda.
