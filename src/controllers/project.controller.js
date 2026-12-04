
import * as projectService from '../services/project.service.js';

// Obtener todos los proyectos.
export async function getAllProjects(req, res) {
  const projects = await projectService.getAllProjects();

  return res.status(200).json({
    data: projects,
  });
}

// Obtener un proyecto por ID.
export async function getProjectById(req, res) {
  const id = req.params.id;

  const project = await projectService.getProjectById(id);

  if (!project) {
    return res.status(404).json({
      message: 'Project not found',
    });
  }

  return res.status(200).json({
    data: project,
  });
}

// Crear un proyecto.
export async function createProject(req, res) {
  const project = await projectService.createProject(req.body);

  return res.status(201).json({
    message: 'Project created successfully',
    data: project,
  });
}

// Actualizar un proyecto.
export async function updateProject(req, res) {
  const id = req.params.id;

  const project = await projectService.updateProject(id, req.body);

  if (!project) {
    return res.status(404).json({
      message: 'Project not found',
    });
  }

  return res.status(200).json({
    message: 'Project updated successfully',
    data: project,
  });
}

// Eliminar un proyecto.
export async function deleteProject(req, res) {
  const id = req.params.id;

  const deleted = await projectService.deleteProject(id);

  if (!deleted) {
    return res.status(404).json({
      message: 'Project not found',
    });
  }

  return res.status(204).send();
}
