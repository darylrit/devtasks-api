import * as projectRepository from '../repositories/project.repository.js';

// Obtener todos los proyectos.
export async function getAllProjects() {
  return await projectRepository.findAll();
}

// Obtener un proyecto por su ID.
export async function getProjectById(id) {
  const project = await projectRepository.findById(id);

  if (!project) {
    return null;
  }

  return project;
}

// Crear un proyecto.
export async function createProject(projectData) {
  const projectId = await projectRepository.create(projectData);

  return await projectRepository.findById(projectId);
}

// Actualizar un proyecto.
export async function updateProject(id, projectData) {
  const existingProject = await projectRepository.findById(id);

  if (!existingProject) {
    return null;
  }

  await projectRepository.update(id, projectData);

  return await projectRepository.findById(id);
}

// Eliminar un proyecto.
export async function deleteProject(id) {
  const existingProject = await projectRepository.findById(id);

  if (!existingProject) {
    return false;
  }

  await projectRepository.deleteById(id);

  return true;
}