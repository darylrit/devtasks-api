
import * as taskRepository from '../repositories/task.repository.js';
import * as projectRepository from '../repositories/project.repository.js';

function createError(message, statusCode) {
    const error = new Error(message);
    error.statusCode = statusCode;

    return error;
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

    return taskRepository.create(taskData);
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

    return taskRepository.update(id, taskData);
}

export async function deleteTask(id) {
    const existingTask = await taskRepository.findById(id);

    if (!existingTask) {
        throw createError('Task not found.', 404);
    }

    return taskRepository.remove(id);
}
