import pool from '../config/database.js';

// Obtener todos los proyectos.
export async function findAll() {
  const { rows } = await pool.query(
    'SELECT id, name, description, status, created_at, updated_at FROM projects ORDER BY created_at DESC'
  );

  return rows;
}

export async function findById(id) {
  const { rows } = await pool.query(
    'SELECT id, name, description, status, created_at, updated_at FROM projects WHERE id = $1',
    [id]
  );

  return rows[0] ?? null;
}

export async function create(project) {
  const { name, description, status } = project;

  const { rows } = await pool.query(
    `INSERT INTO projects (name, description, status)
     VALUES ($1, $2, $3)
     RETURNING id`,
    [name, description, status]
  );

  return rows[0].id;
}

export async function update(id, project) {
  const { name, description, status } = project;

  const result = await pool.query(
    `UPDATE projects
     SET name = $1, description = $2, status = $3
     WHERE id = $4`,
    [name, description, status, id]
  );

  return result.rowCount;
}

export async function deleteById(id) {
  const result = await pool.query(
    'DELETE FROM projects WHERE id = $1',
    [id]
  );

  return result.rowCount;
}

export async function updateStatus(id, status) {
  const sql = `
    UPDATE projects
    SET status = $1
    WHERE id = $2
  `;

  const result = await pool.query(sql, [status, id]);

  return result.rowCount;
}
