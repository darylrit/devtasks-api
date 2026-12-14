
import pool from '../config/database.js';

// Obtener todos los proyectos.
export async function findAll() {
  const [rows] = await pool.execute(
    'SELECT id, name, description, status, created_at, updated_at FROM projects ORDER BY created_at DESC'
  );

  return rows;
}


export async function findById(id) {
  const [rows] = await pool.execute(
    'SELECT id, name, description, status, created_at, updated_at FROM projects WHERE id = ?',
    [id]
  );

  return rows[0] ?? null;
}


export async function create(project) {
  const { name, description, status } = project;

  const [result] = await pool.execute(
    `INSERT INTO projects (name, description, status)
     VALUES (?, ?, ?)`,
    [name, description, status]
  );

  return result.insertId;
}


export async function update(id, project) {
  const { name, description, status } = project;

  const [result] = await pool.execute(
    `UPDATE projects
     SET name = ?, description = ?, status = ?
     WHERE id = ?`,
    [name, description, status, id]
  );

  return result.affectedRows;
}


export async function deleteById(id) {
  const [result] = await pool.execute(
    'DELETE FROM projects WHERE id = ?',
    [id]
  );

  return result.affectedRows;
}


export async function updateStatus(id, status) {
    const sql = `
        UPDATE projects
        SET status = ?
        WHERE id = ?
    `;

    const [result] = await pool.execute(sql, [status, id]);

    return result.affectedRows;
}
