
import { Router } from 'express';

import {
  getAllProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
} from '../controllers/project.controller.js';

import {
  validateProjectId,
  validateCreateProject,
  validateUpdateProject,
} from '../validators/project.validator.js';

const router = Router();

// Obtener todos los proyectos.
router.get('/', getAllProjects);

// Obtener un proyecto por ID.
router.get('/:id', validateProjectId, getProjectById);

// Crear un proyecto.
router.post('/', validateCreateProject, createProject);

// Actualizar un proyecto.
router.put(
  '/:id',
  validateProjectId,
  validateUpdateProject,
  updateProject
);

// Eliminar un proyecto.
router.delete('/:id', validateProjectId, deleteProject);

export default router;
