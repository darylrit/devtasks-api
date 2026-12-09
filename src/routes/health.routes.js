
import { Router } from 'express';

import {
  getHealth,
  getDatabaseHealth,
} from '../controllers/health.controller.js';

const router = Router();

/**
 * @swagger
 * /api/health:
 *   get:
 *     summary: Comprobar el estado de la API
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: La API está funcionando correctamente.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: ok
 *                 message:
 *                   type: string
 *                   example: DevTasks API is running
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 */

/**
 * @swagger
 * /api/health/database:
 *   get:
 *     summary: Comprobar la conexión con MySQL
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: La conexión con la base de datos funciona.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: ok
 *                 database:
 *                   type: string
 *                   example: connected
 *       503:
 *         description: La base de datos no está disponible.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: error
 *                 database:
 *                   type: string
 *                   example: unavailable
 */

router.get('/', getHealth);
router.get('/database', getDatabaseHealth);

export default router;
