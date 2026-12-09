
import * as taskService from '../services/task.service.js';

export async function getAllTasks(req, res) {
    const tasks = await taskService.getAllTasks(req.query);

    return res.status(200).json({
        data: tasks
    });
}

export async function getTaskById(req, res) {
    const task = await taskService.getTaskById(
        req.params.id
    );

    return res.status(200).json({
        data: task
    });
}

export async function getTasksByProjectId(req, res) {
    const tasks = await taskService.getTasksByProjectId(
        req.params.id
    );

    return res.status(200).json({
        data: tasks
    });
}

export async function createTask(req, res) {
    const task = await taskService.createTask(req.body);

    return res.status(201).json({
        data: task,
        message: 'Task created successfully.'
    });
}

export async function updateTask(req, res) {
    const task = await taskService.updateTask(
        req.params.id,
        req.body
    );

    return res.status(200).json({
        data: task,
        message: 'Task updated successfully.'
    });
}

export async function deleteTask(req, res) {
    await taskService.deleteTask(req.params.id);

    return res.status(204).send();
}
