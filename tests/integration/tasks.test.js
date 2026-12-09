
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

// Importaciones dinámicas para garantizar que DB_NAME
// esté configurada antes de crear el pool de conexiones.
const { default: app } = await import('../../src/app.js');
const { default: pool } = await import('../../src/config/database.js');

describe('Tasks API - Integration tests', () => {

    // Eliminar los datos antes de cada prueba.
    beforeEach(async () => {
        await pool.execute('DELETE FROM tasks');
        await pool.execute('DELETE FROM projects');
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

    // --------------------------------------------------
    // GET /api/tasks
    // --------------------------------------------------

    it('GET /api/tasks - debería devolver una lista vacía', async () => {
        const response = await request(app)
            .get('/api/tasks');

        assert.equal(response.status, 200);
        assert.deepEqual(response.body.data, []);
    });

    it('GET /api/tasks - debería devolver todas las tareas', async () => {
        const projectId = await createProject();

        await createTask(projectId, { title: 'Tarea 1' });
        await createTask(projectId, { title: 'Tarea 2' });

        const response = await request(app)
            .get('/api/tasks');

        assert.equal(response.status, 200);
        assert.equal(response.body.data.length, 2);
    });

    it('GET /api/tasks - debería filtrar por proyecto, estado y prioridad', async () => {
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

    it('GET /api/tasks - debería rechazar filtros inválidos', async () => {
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

    it('GET /api/tasks/:id - debería obtener una tarea existente', async () => {
        const projectId = await createProject();
        const task = await createTask(projectId);

        const response = await request(app)
            .get(`/api/tasks/${task.id}`);

        assert.equal(response.status, 200);
        assert.equal(response.body.data.id, task.id);
        assert.equal(response.body.data.title, 'Tarea de prueba');
    });

    it('GET /api/tasks/:id - debería devolver 404 si no existe', async () => {
        const response = await request(app)
            .get('/api/tasks/999999');

        assert.equal(response.status, 404);
    });

    it('GET /api/tasks/:id - debería rechazar un ID inválido', async () => {
        const response = await request(app)
            .get('/api/tasks/abc');

        assert.equal(response.status, 400);
    });

    // --------------------------------------------------
    // POST /api/tasks
    // --------------------------------------------------

    it('POST /api/tasks - debería crear una tarea', async () => {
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

    it('POST /api/tasks - debería rechazar un título vacío', async () => {
        const projectId = await createProject();

        const response = await request(app)
            .post('/api/tasks')
            .send({
                project_id: projectId,
                title: '   ',
            });

        assert.equal(response.status, 400);
    });

    it('POST /api/tasks - debería rechazar un estado inválido', async () => {
        const projectId = await createProject();

        const response = await request(app)
            .post('/api/tasks')
            .send({
                project_id: projectId,
                title: 'Tarea inválida',
                status: 'invalid',
            });

        assert.equal(response.status, 400);
    });

    it('POST /api/tasks - debería rechazar una fecha inválida', async () => {
        const projectId = await createProject();

        const response = await request(app)
            .post('/api/tasks')
            .send({
                project_id: projectId,
                title: 'Tarea con fecha inválida',
                due_date: '2026-02-30',
            });

        assert.equal(response.status, 400);
    });

    it('POST /api/tasks - debería devolver 404 si el proyecto no existe', async () => {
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

    it('PUT /api/tasks/:id - debería actualizar una tarea', async () => {
        const projectId = await createProject();
        const task = await createTask(projectId);

        const response = await request(app)
            .put(`/api/tasks/${task.id}`)
            .send({
                project_id: projectId,
                title: 'Tarea actualizada',
                description: 'Descripción modificada',
                status: 'in_progress',
                priority: 'high',
                due_date: '2026-12-20',
            });

        assert.equal(response.status, 200);
        assert.equal(response.body.data.title, 'Tarea actualizada');
        assert.equal(response.body.data.status, 'in_progress');
        assert.equal(response.body.data.priority, 'high');
    });

    it('PUT /api/tasks/:id - debería rechazar datos incompletos', async () => {
        const projectId = await createProject();
        const task = await createTask(projectId);

        const response = await request(app)
            .put(`/api/tasks/${task.id}`)
            .send({
                project_id: projectId,
                title: 'Nuevo título',
            });

        assert.equal(response.status, 400);
    });

    it('PUT /api/tasks/:id - debería devolver 404 si la tarea no existe', async () => {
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

    it('DELETE /api/tasks/:id - debería eliminar una tarea', async () => {
        const projectId = await createProject();
        const task = await createTask(projectId);

        const response = await request(app)
            .delete(`/api/tasks/${task.id}`);

        assert.equal(response.status, 204);

        const getResponse = await request(app)
            .get(`/api/tasks/${task.id}`);

        assert.equal(getResponse.status, 404);
    });

    it('DELETE /api/tasks/:id - debería devolver 404 si no existe', async () => {
        const response = await request(app)
            .delete('/api/tasks/999999');

        assert.equal(response.status, 404);
    });

    // --------------------------------------------------
    // GET /api/projects/:id/tasks
    // --------------------------------------------------

    it('GET /api/projects/:id/tasks - debería devolver las tareas del proyecto', async () => {
        const projectId = await createProject();

        await createTask(projectId, { title: 'Tarea del proyecto 1' });
        await createTask(projectId, { title: 'Tarea del proyecto 2' });

        const response = await request(app)
            .get(`/api/projects/${projectId}/tasks`);

        assert.equal(response.status, 200);
        assert.equal(response.body.data.length, 2);
    });

    it('GET /api/projects/:id/tasks - debería devolver una lista vacía si no hay tareas', async () => {
        const projectId = await createProject();

        const response = await request(app)
            .get(`/api/projects/${projectId}/tasks`);

        assert.equal(response.status, 200);
        assert.deepEqual(response.body.data, []);
    });

    it('GET /api/projects/:id/tasks - debería devolver 404 si el proyecto no existe', async () => {
        const response = await request(app)
            .get('/api/projects/999999/tasks');

        assert.equal(response.status, 404);
    });


    // --------------------------------------------------
    // VALIDACIONES ADICIONALES
    // --------------------------------------------------

    it('POST /api/tasks - debería rechazar propiedades no permitidas', async () => {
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

    it('POST /api/tasks - debería rechazar títulos de más de 150 caracteres', async () => {
        const projectId = await createProject();

        const response = await request(app)
            .post('/api/tasks')
            .send({
                project_id: projectId,
                title: 'A'.repeat(151),
            });

        assert.equal(response.status, 400);
    });

    it('POST /api/tasks - debería rechazar una prioridad inválida', async () => {
        const projectId = await createProject();

        const response = await request(app)
            .post('/api/tasks')
            .send({
                project_id: projectId,
                title: 'Tarea con prioridad inválida',
                priority: 'urgent',
            });

        assert.equal(response.status, 400);
    });

    it('POST /api/tasks - debería rechazar un ID de proyecto inválido', async () => {
        const response = await request(app)
            .post('/api/tasks')
            .send({
                project_id: 'abc',
                title: 'Tarea con proyecto inválido',
            });

        assert.equal(response.status, 400);
    });

    it('PUT /api/tasks/:id - debería rechazar un proyecto inexistente', async () => {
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

    it('DELETE /api/projects/:id - debería eliminar también sus tareas', async () => {
        const projectId = await createProject();
        const task = await createTask(projectId);

        const deleteResponse = await request(app)
            .delete(`/api/projects/${projectId}`);

        assert.equal(deleteResponse.status, 204);

        const getTaskResponse = await request(app)
            .get(`/api/tasks/${task.id}`);

        assert.equal(getTaskResponse.status, 404);
    });


});
