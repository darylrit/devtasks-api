
import 'dotenv/config';

// IMPORTANTE: seleccionar la base de datos de pruebas
// antes de importar la aplicaciÃ³n y el pool de conexiones.
process.env.DB_NAME = 'devtasks_test';

import test, {
  describe,
  it,
  beforeEach,
  after,
} from 'node:test';

import assert from 'node:assert/strict';
import request from 'supertest';

// Importaciones dinÃ¡micas para asegurar que DB_NAME
// ya tenga el valor de la base de datos de pruebas.
const { default: app } = await import('../../src/app.js');
const { default: pool } = await import('../../src/config/database.js');

describe('Projects API - Integration tests', () => {
  // Limpiar la tabla antes de cada prueba.
  beforeEach(async () => {
    await pool.query('DELETE FROM projects');
  });

  // Cerrar el pool al finalizar todas las pruebas.
  after(async () => {
    await pool.end();
  });

  it('GET /api/projects - deberÃ­a devolver una lista vacÃ­a', async () => {
    const response = await request(app)
      .get('/api/projects');

    assert.equal(response.status, 200);
    assert.deepEqual(response.body.data, []);
  });

  it('POST /api/projects - deberÃ­a crear un proyecto', async () => {
    const response = await request(app)
      .post('/api/projects')
      .send({
        name: 'Proyecto de prueba',
      });

    assert.equal(response.status, 201);
    assert.equal(response.body.data.name, 'Proyecto de prueba');
    assert.equal(response.body.data.description, null);
    assert.equal(response.body.data.status, 'active');
    assert.ok(response.body.data.id);
  });

  it('POST /api/projects - deberÃ­a rechazar un nombre vacÃ­o', async () => {
    const response = await request(app)
      .post('/api/projects')
      .send({
        name: '   ',
      });

    assert.equal(response.status, 400);
  });

  it('GET /api/projects/:id - deberÃ­a obtener un proyecto existente', async () => {
    const created = await request(app)
      .post('/api/projects')
      .send({
        name: 'Proyecto para consultar',
      });

    const projectId = created.body.data.id;

    const response = await request(app)
      .get(`/api/projects/${projectId}`);

    assert.equal(response.status, 200);
    assert.equal(response.body.data.id, projectId);
    assert.equal(response.body.data.name, 'Proyecto para consultar');
  });

  it('PUT /api/projects/:id - deberÃ­a actualizar un proyecto', async () => {
    const created = await request(app)
      .post('/api/projects')
      .send({
        name: 'Proyecto original',
      });

    const projectId = created.body.data.id;

    const response = await request(app)
      .put(`/api/projects/${projectId}`)
      .send({
        name: 'Proyecto actualizado',
        description: 'DescripciÃ³n modificada',
        status: 'completed',
      });

    assert.equal(response.status, 200);
    assert.equal(response.body.data.name, 'Proyecto actualizado');
    assert.equal(response.body.data.description, 'DescripciÃ³n modificada');
    assert.equal(response.body.data.status, 'completed');
  });

  it('PUT /api/projects/:id - deberÃ­a rechazar datos incompletos', async () => {
    const created = await request(app)
      .post('/api/projects')
      .send({
        name: 'Proyecto para actualizar',
      });

    const projectId = created.body.data.id;

    const response = await request(app)
      .put(`/api/projects/${projectId}`)
      .send({
        name: 'Nuevo nombre',
      });

    assert.equal(response.status, 400);
  });

  it('DELETE /api/projects/:id - deberÃ­a eliminar un proyecto', async () => {
    const created = await request(app)
      .post('/api/projects')
      .send({
        name: 'Proyecto para eliminar',
      });

    const projectId = created.body.data.id;

    const response = await request(app)
      .delete(`/api/projects/${projectId}`);

    assert.equal(response.status, 204);

    const getResponse = await request(app)
      .get(`/api/projects/${projectId}`);

    assert.equal(getResponse.status, 404);
  });

  it('GET /api/projects/:id - deberÃ­a rechazar un ID invÃ¡lido', async () => {
    const response = await request(app)
      .get('/api/projects/abc');

    assert.equal(response.status, 400);
  });

  it('GET /ruta-inexistente - deberÃ­a devolver 404', async () => {
    const response = await request(app)
      .get('/ruta-inexistente');

    assert.equal(response.status, 404);
    assert.ok(response.body.message);
  });

  it('GET /api/health - deberÃ­a comprobar el estado de la API', async () => {
    const response = await request(app)
      .get('/api/health');

    assert.equal(response.status, 200);
  });
});

