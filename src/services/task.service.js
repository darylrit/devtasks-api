
import * as taskRepository from '../repositories/task.repository.js';
import * as projectRepository from '../repositories/project.repository.js';

function createError(message, statusCode) {
    const error = new Error(message);
    error.statusCode = statusCode;

    return error;
}

/**
 * Actualiza automáticamente el estado de un proyecto
 * según el estado de sus tareas.
 */
async function synchronizeProjectStatus(projectId) {
    const stats = await taskRepository.getCompletionStats(projectId);

    // Un proyecto sin tareas conserva su estado actual.
    if (stats.totalTasks === 0) {
        return;
    }

    const allTasksCompleted =
        stats.completedTasks === stats.totalTasks;

    const newStatus = allTasksCompleted
        ? 'completed'
        : 'active';

    await projectRepository.updateStatus(projectId, newStatus);
}

export async function getAllTasks(filters = {}) {
    return taskRepository.findAll(filters);
}

export async function getTaskById(id) {
    const task = await taskRepository.findById(id);

    if (!task) {
        throw createError('Task not found.', 404);
    }

    return task;
}

export async function getTasksByProjectId(projectId) {
    const project = await projectRepository.findById(projectId);

    if (!project) {
        throw createError('Project not found.', 404);
    }

    return taskRepository.findByProjectId(projectId);
}

export async function createTask(taskData) {
    const project = await projectRepository.findById(
        taskData.project_id
    );

    if (!project) {
        throw createError(
            'The specified project does not exist.',
            404
        );
    }

    const task = await taskRepository.create(taskData);

    await synchronizeProjectStatus(taskData.project_id);

    return task;
}

export async function updateTask(id, taskData) {
    const existingTask = await taskRepository.findById(id);

    if (!existingTask) {
        throw createError('Task not found.', 404);
    }

    const project = await projectRepository.findById(
        taskData.project_id
    );

    if (!project) {
        throw createError(
            'The specified project does not exist.',
            404
        );
    }

    const updatedTask = await taskRepository.update(id, taskData);

    // Si la tarea cambió de proyecto, sincronizamos ambos.
    const previousProjectId = existingTask.project_id;
    const newProjectId = updatedTask.project_id;

    await synchronizeProjectStatus(previousProjectId);

    if (String(previousProjectId) !== String(newProjectId)) {
        await synchronizeProjectStatus(newProjectId);
    }

    return updatedTask;
}

export async function deleteTask(id) {
    const existingTask = await taskRepository.findById(id);

    if (!existingTask) {
        throw createError('Task not found.', 404);
    }

    await taskRepository.remove(id);

    await synchronizeProjectStatus(existingTask.project_id);
}
