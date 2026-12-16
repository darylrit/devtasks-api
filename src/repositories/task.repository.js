import pool from '../config/database.js';

export async function findAll(filters = {}) {
  let sql = `
    SELECT
      id,
      project_id,
      title,
      description,
      status,
      priority,
      due_date,
      created_at,
      updated_at
    FROM tasks
  `;

  const conditions = [];
  const values = [];

  if (filters.project_id !== undefined) {
    values.push(filters.project_id);
    conditions.push(`project_id = $${values.length}`);
  }

  if (filters.status !== undefined) {
    values.push(filters.status);
    conditions.push(`status = $${values.length}`);
  }

  if (filters.priority !== undefined) {
    values.push(filters.priority);
    conditions.push(`priority = $${values.length}`);
  }

  if (conditions.length > 0) {
    sql += ` WHERE ${conditions.join(' AND ')}`;
  }

  sql += ' ORDER BY created_at DESC, id DESC';

  const { rows } = await pool.query(sql, values);

  return rows;
}

export async function findById(id) {
  const sql = `
    SELECT
      id,
      project_id,
      title,
      description,
      status,
      priority,
      due_date,
      created_at,
      updated_at
    FROM tasks
    WHERE id = $1
  `;

  const { rows } = await pool.query(sql, [id]);

  return rows[0] || null;
}

export async function findByProjectId(projectId) {
  const sql = `
    SELECT
      id,
      project_id,
      title,
      description,
      status,
      priority,
      due_date,
      created_at,
      updated_at
    FROM tasks
    WHERE project_id = $1
    ORDER BY created_at DESC, id DESC
  `;

  const { rows } = await pool.query(sql, [projectId]);

  return rows;
}

export async function create(task) {
  const sql = `
    INSERT INTO tasks (
      project_id,
      title,
      description,
      status,
      priority,
      due_date
    )
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING id
  `;

  const values = [
    task.project_id,
    task.title,
    task.description ?? null,
    task.status ?? 'pending',
    task.priority ?? 'medium',
    task.due_date ?? null,
  ];

  const { rows } = await pool.query(sql, values);

  return findById(rows[0].id);
}

export async function update(id, task) {
  const sql = `
    UPDATE tasks
    SET
      project_id = $1,
      title = $2,
      description = $3,
      status = $4,
      priority = $5,
      due_date = $6
    WHERE id = $7
  `;

  const values = [
    task.project_id,
    task.title,
    task.description,
    task.status,
    task.priority,
    task.due_date,
    id,
  ];

  await pool.query(sql, values);

  return findById(id);
}

export async function remove(id) {
  const sql = `
    DELETE FROM tasks
    WHERE id = $1
  `;

  const result = await pool.query(sql, [id]);

  return result.rowCount > 0;
}

export async function getCompletionStats(projectId) {
  const sql = `
    SELECT
      COUNT(*) AS total_tasks,
      SUM(
        CASE
          WHEN status = 'completed' THEN 1
          ELSE 0
        END
      ) AS completed_tasks
    FROM tasks
    WHERE project_id = $1
  `;

  const { rows } = await pool.query(sql, [projectId]);

  return {
    totalTasks: Number(rows[0].total_tasks),
    completedTasks: Number(rows[0].completed_tasks ?? 0),
  };
}
