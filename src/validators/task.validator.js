
const MAX_UNSIGNED_INT = 4294967295;

const ALLOWED_TASK_STATUSES = [
    'pending',
    'in_progress',
    'completed'
];

const ALLOWED_TASK_PRIORITIES = [
    'low',
    'medium',
    'high'
];

const CREATE_FIELDS = [
    'project_id',
    'title',
    'description',
    'status',
    'priority',
    'due_date'
];

const UPDATE_FIELDS = [
    'project_id',
    'title',
    'description',
    'status',
    'priority',
    'due_date'
];

function sendValidationError(res, message) {
    return res.status(400).json({
        message
    });
}

function isValidId(value) {
    if (typeof value === 'number') {
        return (
            Number.isInteger(value) &&
            value > 0 &&
            value <= MAX_UNSIGNED_INT
        );
    }

    if (typeof value !== 'string' || !/^[1-9]\d*$/.test(value)) {
        return false;
    }

    const id = Number(value);

    return (
        Number.isSafeInteger(id) &&
        id > 0 &&
        id <= MAX_UNSIGNED_INT
    );
}

function isValidDate(value) {
    if (typeof value !== 'string') {
        return false;
    }

    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

    if (!match) {
        return false;
    }

    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);

    const date = new Date(Date.UTC(year, month - 1, day));

    return (
        date.getUTCFullYear() === year &&
        date.getUTCMonth() === month - 1 &&
        date.getUTCDate() === day
    );
}

// Obtener la fecha actual en la zona horaria de Uruguay.
function getTodayDate() {
    const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'America/Montevideo',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    }).formatToParts(new Date());

    const values = {};

    for (const part of parts) {
        if (part.type !== 'literal') {
            values[part.type] = part.value;
        }
    }

    return `${values.year}-${values.month}-${values.day}`;
}

function hasUnexpectedFields(body, allowedFields) {
    return Object.keys(body).some(
        field => !allowedFields.includes(field)
    );
}

// Validar el ID de una tarea recibido por URL.
export function validateTaskId(req, res, next) {
    if (!isValidId(req.params.id)) {
        return sendValidationError(
            res,
            'Task ID must be a positive integer.'
        );
    }

    req.params.id = Number(req.params.id);

    next();
}

// Validar los datos recibidos al crear una tarea.
export function validateCreateTask(req, res, next) {
    const body = req.body;

    if (
        !body ||
        typeof body !== 'object' ||
        Array.isArray(body)
    ) {
        return sendValidationError(
            res,
            'Request body must be a valid object.'
        );
    }

    if (hasUnexpectedFields(body, CREATE_FIELDS)) {
        return sendValidationError(
            res,
            'Request contains unexpected properties.'
        );
    }

    if (!isValidId(body.project_id)) {
        return sendValidationError(
            res,
            'project_id must be a positive integer.'
        );
    }

    if (
        typeof body.title !== 'string' ||
        body.title.trim().length === 0 ||
        body.title.trim().length > 150
    ) {
        return sendValidationError(
            res,
            'Title is required and must contain between 1 and 150 characters.'
        );
    }

    if (
        body.description !== undefined &&
        body.description !== null &&
        typeof body.description !== 'string'
    ) {
        return sendValidationError(
            res,
            'Description must be a string or null.'
        );
    }

    if (
        body.status !== undefined &&
        !ALLOWED_TASK_STATUSES.includes(body.status)
    ) {
        return sendValidationError(
            res,
            'Invalid task status.'
        );
    }

    if (
        body.priority !== undefined &&
        !ALLOWED_TASK_PRIORITIES.includes(body.priority)
    ) {
        return sendValidationError(
            res,
            'Invalid task priority.'
        );
    }

    if (
        body.due_date !== undefined &&
        body.due_date !== null
    ) {
        if (!isValidDate(body.due_date)) {
            return sendValidationError(
                res,
                'due_date must be a valid date in YYYY-MM-DD format.'
            );
        }

        if (body.due_date < getTodayDate()) {
            return sendValidationError(
                res,
                'due_date cannot be earlier than today.'
            );
        }
    }

    body.project_id = Number(body.project_id);
    body.title = body.title.trim();

    if (typeof body.description === 'string') {
        body.description = body.description.trim() || null;
    }

    next();
}

// Validar los datos recibidos al actualizar una tarea.
export function validateUpdateTask(req, res, next) {
    const body = req.body;

    if (
        !body ||
        typeof body !== 'object' ||
        Array.isArray(body)
    ) {
        return sendValidationError(
            res,
            'Request body must be a valid object.'
        );
    }

    if (hasUnexpectedFields(body, UPDATE_FIELDS)) {
        return sendValidationError(
            res,
            'Request contains unexpected properties.'
        );
    }

    const requiredFields = [
        'project_id',
        'title',
        'description',
        'status',
        'priority',
        'due_date'
    ];

    const missingFields = requiredFields.filter(
        field => !Object.hasOwn(body, field)
    );

    if (missingFields.length > 0) {
        return sendValidationError(
            res,
            `Missing required fields: ${missingFields.join(', ')}.`
        );
    }

    if (!isValidId(body.project_id)) {
        return sendValidationError(
            res,
            'project_id must be a positive integer.'
        );
    }

    if (
        typeof body.title !== 'string' ||
        body.title.trim().length === 0 ||
        body.title.trim().length > 150
    ) {
        return sendValidationError(
            res,
            'Title is required and must contain between 1 and 150 characters.'
        );
    }

    if (
        body.description !== null &&
        typeof body.description !== 'string'
    ) {
        return sendValidationError(
            res,
            'Description must be a string or null.'
        );
    }

    if (!ALLOWED_TASK_STATUSES.includes(body.status)) {
        return sendValidationError(
            res,
            'Invalid task status.'
        );
    }

    if (!ALLOWED_TASK_PRIORITIES.includes(body.priority)) {
        return sendValidationError(
            res,
            'Invalid task priority.'
        );
    }

    if (
        body.due_date !== null &&
        !isValidDate(body.due_date)
    ) {
        return sendValidationError(
            res,
            'due_date must be a valid date in YYYY-MM-DD format or null.'
        );
    }

    body.project_id = Number(body.project_id);
    body.title = body.title.trim();

    if (typeof body.description === 'string') {
        body.description = body.description.trim() || null;
    }

    next();
}

// Validar los filtros utilizados al listar tareas.
export function validateTaskFilters(req, res, next) {
    const { project_id, status, priority } = req.query;

    if (
        project_id !== undefined &&
        !isValidId(project_id)
    ) {
        return sendValidationError(
            res,
            'project_id must be a positive integer.'
        );
    }

    if (
        status !== undefined &&
        !ALLOWED_TASK_STATUSES.includes(status)
    ) {
        return sendValidationError(
            res,
            'Invalid task status filter.'
        );
    }

    if (
        priority !== undefined &&
        !ALLOWED_TASK_PRIORITIES.includes(priority)
    ) {
        return sendValidationError(
            res,
            'Invalid task priority filter.'
        );
    }

    if (project_id !== undefined) {
        req.query.project_id = Number(project_id);
    }

    next();
}
