
import { Router } from 'express';

import * as taskController from '../controllers/task.controller.js';

import {
    validateTaskId,
    validateCreateTask,
    validateUpdateTask,
    validateTaskFilters
} from '../validators/task.validator.js';

const router = Router();

/**
 * @swagger
 * /api/tasks:
 *   get:
 *     summary: Obtener todas las tareas
 *     tags: [Tasks]
 *     parameters:
 *       - in: query
 *         name: project_id
 *         schema:
 *           type: integer
 *         description: Filtrar tareas por ID de proyecto.
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, in_progress, completed]
 *         description: Filtrar tareas por estado.
 *       - in: query
 *         name: priority
 *         schema:
 *           type: string
 *           enum: [low, medium, high]
 *         description: Filtrar tareas por prioridad.
 *     responses:
 *       200:
 *         description: Lista de tareas obtenida correctamente.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Task'
 *       400:
 *         description: Filtros inválidos.
 *       500:
 *         description: Error interno del servidor.
 */
router.get(
    '/',
    validateTaskFilters,
    taskController.getAllTasks
);

/**
 * @swagger
 * /api/tasks/{id}:
 *   get:
 *     summary: Obtener una tarea por su ID
 *     tags: [Tasks]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 4294967295
 *         description: Identificador de la tarea.
 *     responses:
 *       200:
 *         description: Tarea encontrada.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   $ref: '#/components/schemas/Task'
 *       400:
 *         description: ID inválido.
 *       404:
 *         description: Tarea no encontrada.
 *       500:
 *         description: Error interno del servidor.
 */
router.get(
    '/:id',
    validateTaskId,
    taskController.getTaskById
);

/**
 * @swagger
 * /api/tasks:
 *   post:
 *     summary: Crear una tarea
 *     tags: [Tasks]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/TaskInput'
 *     responses:
 *       201:
 *         description: Tarea creada correctamente.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   $ref: '#/components/schemas/Task'
 *                 message:
 *                   type: string
 *       400:
 *         description: Datos inválidos.
 *       404:
 *         description: Proyecto asociado no encontrado.
 *       500:
 *         description: Error interno del servidor.
 */
router.post(
    '/',
    validateCreateTask,
    taskController.createTask
);

/**
 * @swagger
 * /api/tasks/{id}:
 *   put:
 *     summary: Actualizar una tarea
 *     tags: [Tasks]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 4294967295
 *         description: Identificador de la tarea.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/TaskUpdateInput'
 *     responses:
 *       200:
 *         description: Tarea actualizada correctamente.
 *       400:
 *         description: Datos o ID inválidos.
 *       404:
 *         description: Tarea o proyecto no encontrado.
 *       500:
 *         description: Error interno del servidor.
 */
router.put(
    '/:id',
    validateTaskId,
    validateUpdateTask,
    taskController.updateTask
);

/**
 * @swagger
 * /api/tasks/{id}:
 *   delete:
 *     summary: Eliminar una tarea
 *     tags: [Tasks]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 4294967295
 *         description: Identificador de la tarea.
 *     responses:
 *       204:
 *         description: Tarea eliminada correctamente.
 *       400:
 *         description: ID inválido.
 *       404:
 *         description: Tarea no encontrada.
 *       500:
 *         description: Error interno del servidor.
 */
router.delete(
    '/:id',
    validateTaskId,
    taskController.deleteTask
);

export default router;
