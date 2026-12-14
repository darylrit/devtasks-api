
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
        conditions.push('project_id = ?');
        values.push(filters.project_id);
    }

    if (filters.status !== undefined) {
        conditions.push('status = ?');
        values.push(filters.status);
    }

    if (filters.priority !== undefined) {
        conditions.push('priority = ?');
        values.push(filters.priority);
    }

    if (conditions.length > 0) {
        sql += ` WHERE ${conditions.join(' AND ')}`;
    }

    sql += ' ORDER BY created_at DESC, id DESC';

    const [rows] = await pool.execute(sql, values);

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
        WHERE id = ?
    `;

    const [rows] = await pool.execute(sql, [id]);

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
        WHERE project_id = ?
        ORDER BY created_at DESC, id DESC
    `;

    const [rows] = await pool.execute(sql, [projectId]);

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
        VALUES (?, ?, ?, ?, ?, ?)
    `;

    const values = [
        task.project_id,
        task.title,
        task.description ?? null,
        task.status ?? 'pending',
        task.priority ?? 'medium',
        task.due_date ?? null
    ];

    const [result] = await pool.execute(sql, values);

    return findById(result.insertId);
}

export async function update(id, task) {
    const sql = `
        UPDATE tasks
        SET
            project_id = ?,
            title = ?,
            description = ?,
            status = ?,
            priority = ?,
            due_date = ?
        WHERE id = ?
    `;

    const values = [
        task.project_id,
        task.title,
        task.description,
        task.status,
        task.priority,
        task.due_date,
        id
    ];

    await pool.execute(sql, values);

    return findById(id);
}

export async function remove(id) {
    const sql = `
        DELETE FROM tasks
        WHERE id = ?
    `;

    const [result] = await pool.execute(sql, [id]);

    return result.affectedRows > 0;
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
        WHERE project_id = ?
    `;

    const [rows] = await pool.execute(sql, [projectId]);

    return {
        totalTasks: Number(rows[0].total_tasks),
        completedTasks: Number(rows[0].completed_tasks ?? 0)
    };
}

