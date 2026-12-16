
import 'dotenv/config';

// IMPORTANTE: utilizar exclusivamente la base de datos de pruebas.
process.env.DB_NAME = 'devtasks_test';

import {
    describe,
    it,
    beforeEach,
    after,
} from 'node:test';

import assert from 'node:assert/strict';
import request from 'supertest';

// Importaciones dinÃ¡micas para garantizar que DB_NAME
// estÃ© configurada antes de crear el pool de conexiones.
const { default: app } = await import('../../src/app.js');
const { default: pool } = await import('../../src/config/database.js');

describe('Tasks API - Integration tests', () => {

    // Eliminar los datos antes de cada prueba.
    beforeEach(async () => {
        await pool.query('DELETE FROM tasks');
        await pool.query('DELETE FROM projects');
    });

    // Cerrar las conexiones al finalizar.
    after(async () => {
        await pool.end();
    });

    // Crear un proyecto para utilizarlo en las pruebas.
    async function createProject() {
        const response = await request(app)
            .post('/api/projects')
            .send({
                name: 'Proyecto de prueba',
            });

        assert.equal(response.status, 201);

        return response.body.data.id;
    }

    // Crear una tarea utilizando un proyecto existente.
    async function createTask(projectId, overrides = {}) {
        const response = await request(app)
            .post('/api/tasks')
            .send({
                project_id: projectId,
                title: 'Tarea de prueba',
                ...overrides,
            });

        assert.equal(response.status, 201);

        return response.body.data;
    }

    // Obtener un proyecto para comprobar su estado.
    async function getProject(projectId) {
        const response = await request(app)
            .get(`/api/projects/${projectId}`);

        assert.equal(response.status, 200);

        return response.body.data;
    }

    // Actualizar una tarea utilizando todos los campos requeridos.
    async function updateTask(task, overrides = {}) {
        const response = await request(app)
            .put(`/api/tasks/${task.id}`)
            .send({
                project_id: task.project_id,
                title: task.title,
                description: task.description,
                status: task.status,
                priority: task.priority,
                due_date: task.due_date,
                ...overrides
            });

        return response;
    }

    // Obtener la fecha actual en la zona horaria de Uruguay.
    function getTodayDate() {
        const parts = new Intl.DateTimeFormat('en-CA', {
            timeZone: 'America/Montevideo',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        }).formatToParts(new Date());

        const values = {};

        for (const part of parts) {
            if (part.type !== 'literal') {
                values[part.type] = part.value;
            }
        }

        return `${values.year}-${values.month}-${values.day}`;
    }

    // Obtener una fecha desplazada respecto al dÃ­a actual.
    // Por ejemplo: -1 = ayer, 1 = maÃ±ana.
    function getDateOffset(days) {
        const [year, month, day] = getTodayDate()
            .split('-')
            .map(Number);

        const date = new Date(Date.UTC(year, month - 1, day));

        date.setUTCDate(date.getUTCDate() + days);

        return date.toISOString().slice(0, 10);
    }
    
    // --------------------------------------------------
    // GET /api/tasks
    // --------------------------------------------------

    it('GET /api/tasks - deberÃ­a devolver una lista vacÃ­a', async () => {
        const response = await request(app)
            .get('/api/tasks');

        assert.equal(response.status, 200);
        assert.deepEqual(response.body.data, []);
    });

    it('GET /api/tasks - deberÃ­a devolver todas las tareas', async () => {
        const projectId = await createProject();

        await createTask(projectId, { title: 'Tarea 1' });
        await createTask(projectId, { title: 'Tarea 2' });

        const response = await request(app)
            .get('/api/tasks');

        assert.equal(response.status, 200);
        assert.equal(response.body.data.length, 2);
    });

    it('GET /api/tasks - deberÃ­a filtrar por proyecto, estado y prioridad', async () => {
        const projectId = await createProject();

        await createTask(projectId, {
            title: 'Tarea coincidente',
            status: 'in_progress',
            priority: 'high',
        });

        await createTask(projectId, {
            title: 'Tarea con otro estado',
            status: 'pending',
            priority: 'high',
        });

        await createTask(projectId, {
            title: 'Tarea con otra prioridad',
            status: 'in_progress',
            priority: 'low',
        });

        const response = await request(app)
            .get('/api/tasks')
            .query({
                project_id: projectId,
                status: 'in_progress',
                priority: 'high',
            });

        assert.equal(response.status, 200);
        assert.equal(response.body.data.length, 1);
        assert.equal(
            response.body.data[0].title,
            'Tarea coincidente'
        );
    });

    it('GET /api/tasks - deberÃ­a rechazar filtros invÃ¡lidos', async () => {
        const response = await request(app)
            .get('/api/tasks')
            .query({
                status: 'invalid_status',
            });

        assert.equal(response.status, 400);
    });

    // --------------------------------------------------
    // GET /api/tasks/:id
    // --------------------------------------------------

    it('GET /api/tasks/:id - deberÃ­a obtener una tarea existente', async () => {
        const projectId = await createProject();
        const task = await createTask(projectId);

        const response = await request(app)
            .get(`/api/tasks/${task.id}`);

        assert.equal(response.status, 200);
        assert.equal(response.body.data.id, task.id);
        assert.equal(response.body.data.title, 'Tarea de prueba');
    });

    it('GET /api/tasks/:id - deberÃ­a devolver 404 si no existe', async () => {
        const response = await request(app)
            .get('/api/tasks/999999');

        assert.equal(response.status, 404);
    });

    it('GET /api/tasks/:id - deberÃ­a rechazar un ID invÃ¡lido', async () => {
        const response = await request(app)
            .get('/api/tasks/abc');

        assert.equal(response.status, 400);
    });

    // --------------------------------------------------
    // POST /api/tasks
    // --------------------------------------------------

    it('POST /api/tasks - deberÃ­a crear una tarea', async () => {
        const projectId = await createProject();

        const response = await request(app)
            .post('/api/tasks')
            .send({
                project_id: projectId,
                title: 'Implementar pruebas',
            });

        assert.equal(response.status, 201);
        assert.equal(response.body.data.title, 'Implementar pruebas');
        assert.equal(response.body.data.project_id, projectId);
        assert.equal(response.body.data.status, 'pending');
        assert.equal(response.body.data.priority, 'medium');
        assert.equal(response.body.data.description, null);
        assert.equal(response.body.data.due_date, null);
    });

    it('POST /api/tasks - deberÃ­a rechazar un tÃ­tulo vacÃ­o', async () => {
        const projectId = await createProject();

        const response = await request(app)
            .post('/api/tasks')
            .send({
                project_id: projectId,
                title: '   ',
            });

        assert.equal(response.status, 400);
    });

    it('POST /api/tasks - deberÃ­a rechazar un estado invÃ¡lido', async () => {
        const projectId = await createProject();

        const response = await request(app)
            .post('/api/tasks')
            .send({
                project_id: projectId,
                title: 'Tarea invÃ¡lida',
                status: 'invalid',
            });

        assert.equal(response.status, 400);
    });

    it('POST /api/tasks - deberÃ­a rechazar una fecha invÃ¡lida', async () => {
        const projectId = await createProject();

        const response = await request(app)
            .post('/api/tasks')
            .send({
                project_id: projectId,
                title: 'Tarea con fecha invÃ¡lida',
                due_date: '2026-02-30',
            });

        assert.equal(response.status, 400);
    });

    it('POST /api/tasks - deberÃ­a rechazar una fecha anterior a hoy', async () => {
    const projectId = await createProject();

    const response = await request(app)
        .post('/api/tasks')
        .send({
            project_id: projectId,
            title: 'Tarea con fecha pasada',
            due_date: getDateOffset(-1),
        });

    assert.equal(response.status, 400);
    });

    it('POST /api/tasks - deberÃ­a aceptar una fecha igual a hoy', async () => {
    const projectId = await createProject();

    // Obtener la fecha actual de Uruguay.
    const today = getTodayDate();

    const response = await request(app)
        .post('/api/tasks')
        .send({
            project_id: projectId,
            title: 'Tarea con fecha de hoy',
            due_date: today,
        });

    assert.equal(response.status, 201);
    assert.equal(response.body.data.due_date.slice(0, 10), today);
    });

    it('POST /api/tasks - deberÃ­a aceptar una fecha futura', async () => {
        const projectId = await createProject();

        const futureDate = getDateOffset(5);

        const response = await request(app)
            .post('/api/tasks')
            .send({
                project_id: projectId,
                title: 'Tarea con fecha futura',
                due_date: futureDate,
            });

        assert.equal(response.status, 201);
        assert.equal(response.body.data.due_date.slice(0, 10), futureDate);
    });

    it('POST /api/tasks - deberÃ­a devolver 404 si el proyecto no existe', async () => {
        const response = await request(app)
            .post('/api/tasks')
            .send({
                project_id: 999999,
                title: 'Tarea sin proyecto',
            });

        assert.equal(response.status, 404);
    });

    // --------------------------------------------------
    // PUT /api/tasks/:id
    // --------------------------------------------------

    it('PUT /api/tasks/:id - deberÃ­a actualizar una tarea', async () => {
        const projectId = await createProject();
        const task = await createTask(projectId);

        const response = await request(app)
            .put(`/api/tasks/${task.id}`)
            .send({
                project_id: projectId,
                title: 'Tarea actualizada',
                description: 'DescripciÃ³n modificada',
                status: 'in_progress',
                priority: 'high',
                due_date: '2026-12-20',
            });

        assert.equal(response.status, 200);
        assert.equal(response.body.data.title, 'Tarea actualizada');
        assert.equal(response.body.data.status, 'in_progress');
        assert.equal(response.body.data.priority, 'high');
    });

    it('PUT /api/tasks/:id - deberÃ­a rechazar datos incompletos', async () => {
        const projectId = await createProject();
        const task = await createTask(projectId);

        const response = await request(app)
            .put(`/api/tasks/${task.id}`)
            .send({
                project_id: projectId,
                title: 'Nuevo tÃ­tulo',
            });

        assert.equal(response.status, 400);
    });

    it('PUT /api/tasks/:id - deberÃ­a devolver 404 si la tarea no existe', async () => {
        const projectId = await createProject();

        const response = await request(app)
            .put('/api/tasks/999999')
            .send({
                project_id: projectId,
                title: 'Tarea actualizada',
                description: null,
                status: 'pending',
                priority: 'medium',
                due_date: null,
            });

        assert.equal(response.status, 404);
    });

    // --------------------------------------------------
    // DELETE /api/tasks/:id
    // --------------------------------------------------

    it('DELETE /api/tasks/:id - deberÃ­a eliminar una tarea', async () => {
        const projectId = await createProject();
        const task = await createTask(projectId);

        const response = await request(app)
            .delete(`/api/tasks/${task.id}`);

        assert.equal(response.status, 204);

        const getResponse = await request(app)
            .get(`/api/tasks/${task.id}`);

        assert.equal(getResponse.status, 404);
    });

    it('DELETE /api/tasks/:id - deberÃ­a devolver 404 si no existe', async () => {
        const response = await request(app)
            .delete('/api/tasks/999999');

        assert.equal(response.status, 404);
    });

    // --------------------------------------------------
    // GET /api/projects/:id/tasks
    // --------------------------------------------------

    it('GET /api/projects/:id/tasks - deberÃ­a devolver las tareas del proyecto', async () => {
        const projectId = await createProject();

        await createTask(projectId, { title: 'Tarea del proyecto 1' });
        await createTask(projectId, { title: 'Tarea del proyecto 2' });

        const response = await request(app)
            .get(`/api/projects/${projectId}/tasks`);

        assert.equal(response.status, 200);
        assert.equal(response.body.data.length, 2);
    });

    it('GET /api/projects/:id/tasks - deberÃ­a devolver una lista vacÃ­a si no hay tareas', async () => {
        const projectId = await createProject();

        const response = await request(app)
            .get(`/api/projects/${projectId}/tasks`);

        assert.equal(response.status, 200);
        assert.deepEqual(response.body.data, []);
    });

    it('GET /api/projects/:id/tasks - deberÃ­a devolver 404 si el proyecto no existe', async () => {
        const response = await request(app)
            .get('/api/projects/999999/tasks');

        assert.equal(response.status, 404);
    });


    // --------------------------------------------------
    // VALIDACIONES ADICIONALES
    // --------------------------------------------------

    it('POST /api/tasks - deberÃ­a rechazar propiedades no permitidas', async () => {
        const projectId = await createProject();

        const response = await request(app)
            .post('/api/tasks')
            .send({
                project_id: projectId,
                title: 'Tarea de prueba',
                propiedad_inventada: 'valor no permitido',
            });

        assert.equal(response.status, 400);
    });

    it('POST /api/tasks - deberÃ­a rechazar tÃ­tulos de mÃ¡s de 150 caracteres', async () => {
        const projectId = await createProject();

        const response = await request(app)
            .post('/api/tasks')
            .send({
                project_id: projectId,
                title: 'A'.repeat(151),
            });

        assert.equal(response.status, 400);
    });

    it('POST /api/tasks - deberÃ­a rechazar una prioridad invÃ¡lida', async () => {
        const projectId = await createProject();

        const response = await request(app)
            .post('/api/tasks')
            .send({
                project_id: projectId,
                title: 'Tarea con prioridad invÃ¡lida',
                priority: 'urgent',
            });

        assert.equal(response.status, 400);
    });

    it('POST /api/tasks - deberÃ­a rechazar un ID de proyecto invÃ¡lido', async () => {
        const response = await request(app)
            .post('/api/tasks')
            .send({
                project_id: 'abc',
                title: 'Tarea con proyecto invÃ¡lido',
            });

        assert.equal(response.status, 400);
    });

    it('PUT /api/tasks/:id - deberÃ­a rechazar un proyecto inexistente', async () => {
        const projectId = await createProject();
        const task = await createTask(projectId);

        const response = await request(app)
            .put(`/api/tasks/${task.id}`)
            .send({
                project_id: 999999,
                title: 'Tarea actualizada',
                description: null,
                status: 'pending',
                priority: 'medium',
                due_date: null,
            });

        assert.equal(response.status, 404);
    });

    it('DELETE /api/projects/:id - deberÃ­a eliminar tambiÃ©n sus tareas', async () => {
        const projectId = await createProject();
        const task = await createTask(projectId);

        const deleteResponse = await request(app)
            .delete(`/api/projects/${projectId}`);

        assert.equal(deleteResponse.status, 204);

        const getTaskResponse = await request(app)
            .get(`/api/tasks/${task.id}`);

        assert.equal(getTaskResponse.status, 404);
    });


    // --------------------------------------------------
    // SINCRONIZACIÃ“N AUTOMÃTICA DEL ESTADO DEL PROYECTO
    // --------------------------------------------------

    it('POST /api/tasks - deberÃ­a mantener el proyecto activo al crear una tarea pendiente', async () => {
        const projectId = await createProject();

        await createTask(projectId, {
            status: 'pending'
        });

        const project = await getProject(projectId);

        assert.equal(project.status, 'active');
    });

    it('POST /api/tasks - deberÃ­a completar el proyecto al crear una tarea completada', async () => {
        const projectId = await createProject();

        await createTask(projectId, {
            status: 'completed'
        });

        const project = await getProject(projectId);

        assert.equal(project.status, 'completed');
    });

    it('PUT /api/tasks/:id - deberÃ­a completar el proyecto al completar todas sus tareas', async () => {
        const projectId = await createProject();

        const task = await createTask(projectId);

        await updateTask(task, {
            status: 'completed'
        });

        const project = await getProject(projectId);

        assert.equal(project.status, 'completed');
    });

    it('PUT /api/tasks/:id - deberÃ­a volver a activar el proyecto al reabrir una tarea', async () => {
        const projectId = await createProject();

        const task = await createTask(projectId, {
            status: 'completed'
        });

        await updateTask(task, {
            status: 'pending'
        });

        const project = await getProject(projectId);

        assert.equal(project.status, 'active');
    });

    it('PUT /api/tasks/:id - deberÃ­a mantener activo el proyecto si tiene tareas pendientes', async () => {
        const projectId = await createProject();

        await createTask(projectId, {
            title: 'Tarea completada',
            status: 'completed'
        });

        await createTask(projectId, {
            title: 'Tarea pendiente',
            status: 'pending'
        });

        const project = await getProject(projectId);

        assert.equal(project.status, 'active');
    });

    it('DELETE /api/tasks/:id - deberÃ­a completar el proyecto al eliminar su Ãºltima tarea pendiente', async () => {
        const projectId = await createProject();

        await createTask(projectId, {
            title: 'Tarea completada',
            status: 'completed'
        });

        const pendingTask = await createTask(projectId, {
            title: 'Tarea pendiente',
            status: 'pending'
        });

        await request(app)
            .delete(`/api/tasks/${pendingTask.id}`)
            .expect(204);

        const project = await getProject(projectId);

        assert.equal(project.status, 'completed');
    });

    it('DELETE /api/tasks/:id - deberÃ­a conservar el estado del proyecto al eliminar su Ãºnica tarea', async () => {
    const projectId = await createProject();

    const task = await createTask(projectId, {
        title: 'Ãšnica tarea del proyecto',
        status: 'completed'
    });

    // Comprobar que el proyecto quedÃ³ completado.
    const projectBeforeDelete = await getProject(projectId);

    assert.equal(projectBeforeDelete.status, 'completed');

    // Eliminar la Ãºnica tarea.
    await request(app)
        .delete(`/api/tasks/${task.id}`)
        .expect(204);

    // Comprobar que el proyecto conserva su estado.
    const projectAfterDelete = await getProject(projectId);

    assert.equal(projectAfterDelete.status, 'completed');
    });

    it('PUT /api/tasks/:id - deberÃ­a sincronizar ambos proyectos al mover una tarea', async () => {
        const firstProjectId = await createProject();
        const secondProjectId = await createProject();

        await createTask(firstProjectId, {
            title: 'Tarea pendiente restante',
            status: 'pending'
        });

        const completedTask = await createTask(firstProjectId, {
            title: 'Tarea que se moverÃ¡',
            status: 'completed'
        });

        await createTask(secondProjectId, {
            title: 'Tarea completada del segundo proyecto',
            status: 'completed'
        });

        await updateTask(completedTask, {
            project_id: secondProjectId
        });

        const firstProject = await getProject(firstProjectId);
        const secondProject = await getProject(secondProjectId);

        assert.equal(firstProject.status, 'active');
        assert.equal(secondProject.status, 'completed');
    });

});

