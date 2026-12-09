
import { Router } from 'express';

import {
    getAllProjects,
    getProjectById,
    createProject,
    updateProject,
    deleteProject,
} from '../controllers/project.controller.js';

import {
    getTasksByProjectId,
} from '../controllers/task.controller.js';

import {
    validateProjectId,
    validateCreateProject,
    validateUpdateProject,
} from '../validators/project.validator.js';

const router = Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     Project:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *         name:
 *           type: string
 *           example: DevTasks API
 *         description:
 *           type: string
 *           nullable: true
 *           example: API REST para gestionar proyectos.
 *         status:
 *           type: string
 *           enum: [active, completed, paused]
 *           example: active
 *         created_at:
 *           type: string
 *           format: date-time
 *         updated_at:
 *           type: string
 *           format: date-time
 *
 *     ProjectInput:
 *       type: object
 *       required:
 *         - name
 *       properties:
 *         name:
 *           type: string
 *           maxLength: 120
 *           example: Mi nuevo proyecto
 *         description:
 *           type: string
 *           nullable: true
 *           example: Descripción del proyecto.
 *         status:
 *           type: string
 *           enum: [active, completed, paused]
 *           default: active
 *
 *     Task:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *         project_id:
 *           type: integer
 *           example: 1
 *         title:
 *           type: string
 *           example: Implementar autenticación
 *         description:
 *           type: string
 *           nullable: true
 *           example: Crear el sistema de autenticación.
 *         status:
 *           type: string
 *           enum: [pending, in_progress, completed]
 *           example: pending
 *         priority:
 *           type: string
 *           enum: [low, medium, high]
 *           example: medium
 *         due_date:
 *           type: string
 *           format: date
 *           nullable: true
 *           example: '2026-12-20'
 *         created_at:
 *           type: string
 *           format: date-time
 *         updated_at:
 *           type: string
 *           format: date-time
 *
 *     TaskInput:
 *       type: object
 *       required:
 *         - project_id
 *         - title
 *       properties:
 *         project_id:
 *           type: integer
 *           example: 1
 *         title:
 *           type: string
 *           maxLength: 150
 *           example: Implementar autenticación
 *         description:
 *           type: string
 *           nullable: true
 *           example: Crear el sistema de autenticación.
 *         status:
 *           type: string
 *           enum: [pending, in_progress, completed]
 *           default: pending
 *         priority:
 *           type: string
 *           enum: [low, medium, high]
 *           default: medium
 *         due_date:
 *           type: string
 *           format: date
 *           nullable: true
 *           example: '2026-12-20'
 *
 *     TaskUpdateInput:
 *       type: object
 *       required:
 *         - project_id
 *         - title
 *         - description
 *         - status
 *         - priority
 *         - due_date
 *       properties:
 *         project_id:
 *           type: integer
 *           example: 1
 *         title:
 *           type: string
 *           maxLength: 150
 *           example: Implementar autenticación
 *         description:
 *           type: string
 *           nullable: true
 *           example: Crear el sistema de autenticación.
 *         status:
 *           type: string
 *           enum: [pending, in_progress, completed]
 *           example: in_progress
 *         priority:
 *           type: string
 *           enum: [low, medium, high]
 *           example: high
 *         due_date:
 *           type: string
 *           format: date
 *           nullable: true
 *           example: '2026-12-20'
 *
 *     Error:
 *       type: object
 *       properties:
 *         message:
 *           type: string
 *           example: Project not found
 */

/**
 * @swagger
 * /api/projects:
 *   get:
 *     summary: Obtener todos los proyectos
 *     tags: [Projects]
 *     responses:
 *       200:
 *         description: Lista de proyectos obtenida correctamente.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Project'
 *       500:
 *         description: Error interno del servidor.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/', getAllProjects);

/**
 * @swagger
 * /api/projects/{id}/tasks:
 *   get:
 *     summary: Obtener todas las tareas de un proyecto
 *     tags: [Tasks]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 4294967295
 *         description: Identificador del proyecto.
 *     responses:
 *       200:
 *         description: Tareas del proyecto obtenidas correctamente.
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
 *         description: ID inválido.
 *       404:
 *         description: Proyecto no encontrado.
 *       500:
 *         description: Error interno del servidor.
 */
router.get(
    '/:id/tasks',
    validateProjectId,
    getTasksByProjectId
);

/**
 * @swagger
 * /api/projects/{id}:
 *   get:
 *     summary: Obtener un proyecto por su ID
 *     tags: [Projects]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 4294967295
 *         description: Identificador del proyecto.
 *     responses:
 *       200:
 *         description: Proyecto encontrado.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   $ref: '#/components/schemas/Project'
 *       400:
 *         description: ID inválido.
 *       404:
 *         description: Proyecto no encontrado.
 */
router.get('/:id', validateProjectId, getProjectById);

/**
 * @swagger
 * /api/projects:
 *   post:
 *     summary: Crear un proyecto
 *     tags: [Projects]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ProjectInput'
 *     responses:
 *       201:
 *         description: Proyecto creado correctamente.
 *       400:
 *         description: Datos inválidos.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/', validateCreateProject, createProject);

/**
 * @swagger
 * /api/projects/{id}:
 *   put:
 *     summary: Actualizar un proyecto
 *     tags: [Projects]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 4294967295
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ProjectInput'
 *     responses:
 *       200:
 *         description: Proyecto actualizado correctamente.
 *       400:
 *         description: Datos o ID inválidos.
 *       404:
 *         description: Proyecto no encontrado.
 */
router.put('/:id', validateProjectId, validateUpdateProject, updateProject);

/**
 * @swagger
 * /api/projects/{id}:
 *   delete:
 *     summary: Eliminar un proyecto
 *     tags: [Projects]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 4294967295
 *     responses:
 *       204:
 *         description: Proyecto eliminado correctamente.
 *       400:
 *         description: ID inválido.
 *       404:
 *         description: Proyecto no encontrado.
 */
router.delete('/:id', validateProjectId, deleteProject);

export default router;
