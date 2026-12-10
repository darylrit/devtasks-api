
import { apiRequest } from './api';

// Obtener todos los proyectos.
export async function getProjects() {
  const response = await apiRequest('/projects');

  return response.data;
}

// Obtener un proyecto por ID.
export async function getProjectById(id) {
  const response = await apiRequest(`/projects/${id}`);

  return response.data;
}

// Crear un proyecto.
export async function createProject(projectData) {
  const response = await apiRequest('/projects', {
    method: 'POST',
    body: JSON.stringify(projectData),
  });

  return response.data;
}

// Actualizar un proyecto.
export async function updateProject(id, projectData) {
  const response = await apiRequest(`/projects/${id}`, {
    method: 'PUT',
    body: JSON.stringify(projectData),
  });

  return response.data;
}

// Eliminar un proyecto.
export async function deleteProject(id) {
  await apiRequest(`/projects/${id}`, {
    method: 'DELETE',
  });
}
