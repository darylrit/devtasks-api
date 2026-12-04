
import pool from '../config/database.js';

export function getHealth(req, res) {
  return res.status(200).json({
    status: 'ok',
    message: 'DevTasks API is running',
    timestamp: new Date().toISOString(),
  });
}

export async function getDatabaseHealth(req, res) {
  try {
    await pool.query('SELECT 1');

    return res.status(200).json({
      status: 'ok',
      database: 'connected',
    });
  } catch (error) {
    console.error('Database health check failed:', error.message);

    return res.status(503).json({
      status: 'error',
      database: 'unavailable',
    });
  }
}
