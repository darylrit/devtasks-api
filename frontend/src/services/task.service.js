
import { apiRequest } from './api';

// Obtener todas las tareas, con filtros opcionales.

function notifyTasksUpdated() {
  window.dispatchEvent(new Event('devtasks:tasks-updated'));
}

export async function getTasks(filters = {}) {
  const queryParams = new URLSearchParams();

  if (filters.project_id) {
    queryParams.set('project_id', filters.project_id);
  }

  if (filters.status) {
    queryParams.set('status', filters.status);
  }

  if (filters.priority) {
    queryParams.set('priority', filters.priority);
  }

  const queryString = queryParams.toString();
  const endpoint = queryString
    ? `/tasks?${queryString}`
    : '/tasks';

  const response = await apiRequest(endpoint);

  return response.data;
}

// Obtener una tarea por ID.
export async function getTaskById(id) {
  const response = await apiRequest(`/tasks/${id}`);

  return response.data;
}

// Obtener las tareas de un proyecto.
export async function getTasksByProjectId(projectId) {
  const response = await apiRequest(`/projects/${projectId}/tasks`);

  return response.data;
}

// Crear una tarea.
export async function createTask(taskData) {
  const response = await apiRequest('/tasks', {
    method: 'POST',
    body: JSON.stringify(taskData),
  });

  notifyTasksUpdated();

  return response.data;
}

// Actualizar una tarea.
export async function updateTask(id, taskData) {
  const response = await apiRequest(`/tasks/${id}`, {
    method: 'PUT',
    body: JSON.stringify(taskData),
  });

  notifyTasksUpdated();

  return response.data;
}

// Eliminar una tarea.
export async function deleteTask(id) {
  await apiRequest(`/tasks/${id}`, {
    method: 'DELETE',
  });

  notifyTasksUpdated();
}
