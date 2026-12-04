
const VALID_STATUSES = ['active', 'completed', 'paused'];
const MAX_PROJECT_NAME_LENGTH = 120;
const MAX_PROJECT_ID = 4294967295;

const ALLOWED_FIELDS = ['name', 'description', 'status'];

// Comprobar que el cuerpo de la petición sea un objeto válido.
function validateRequestBody(req, res) {
  const body = req.body;

  if (
    body === null ||
    typeof body !== 'object' ||
    Array.isArray(body)
  ) {
    res.status(400).json({
      message: 'Request body must be a valid JSON object',
    });
    return false;
  }

  // Rechazar propiedades que no pertenecen al proyecto.
  const unexpectedFields = Object.keys(body).filter(
    (field) => !ALLOWED_FIELDS.includes(field)
  );

  if (unexpectedFields.length > 0) {
    res.status(400).json({
      message: 'Unexpected properties in request body',
      fields: unexpectedFields,
    });
    return false;
  }

  return true;
}

// Validar el nombre del proyecto.
function validateName(name) {
  if (typeof name !== 'string') {
    return 'Project name is required and must be a string';
  }

  if (name.trim().length === 0) {
    return 'Project name cannot be empty';
  }

  if (name.trim().length > MAX_PROJECT_NAME_LENGTH) {
    return 'Project name cannot exceed 120 characters';
  }

  return null;
}

// Validar la descripción.
function validateDescription(description) {
  if (description !== null && typeof description !== 'string') {
    return 'Project description must be a string or null';
  }

  return null;
}

// Validar el estado.
function validateStatus(status) {
  if (!VALID_STATUSES.includes(status)) {
    return 'Project status must be active, completed or paused';
  }

  return null;
}

// Validar el ID recibido por URL.
export function validateProjectId(req, res, next) {
  const { id } = req.params;

  if (!/^[1-9]\d*$/.test(id)) {
    return res.status(400).json({
      message: 'Project ID must be a positive integer',
    });
  }

  const numericId = Number(id);

  if (
    !Number.isSafeInteger(numericId) ||
    numericId > MAX_PROJECT_ID
  ) {
    return res.status(400).json({
      message: 'Project ID is out of range',
    });
  }

  // Convertir el ID a número para las siguientes capas.
  req.params.id = numericId;

  next();
}

// Validaciones para crear un proyecto.
export function validateCreateProject(req, res, next) {
  if (!validateRequestBody(req, res)) return;

  const { name } = req.body;

  const nameError = validateName(name);

  if (nameError) {
    return res.status(400).json({
      message: nameError,
    });
  }

  // La descripción es opcional al crear.
  if (req.body.description === undefined) {
    req.body.description = null;
  }

  const descriptionError = validateDescription(
    req.body.description
  );

  if (descriptionError) {
    return res.status(400).json({
      message: descriptionError,
    });
  }

  // El estado es opcional al crear.
  if (req.body.status === undefined) {
    req.body.status = 'active';
  }

  const statusError = validateStatus(req.body.status);

  if (statusError) {
    return res.status(400).json({
      message: statusError,
    });
  }

  // Normalizar el nombre eliminando espacios exteriores.
  req.body.name = name.trim();

  next();
}

// Validaciones para actualizar un proyecto.
export function validateUpdateProject(req, res, next) {
  if (!validateRequestBody(req, res)) return;

  const { name, description, status } = req.body;

  const nameError = validateName(name);

  if (nameError) {
    return res.status(400).json({
      message: nameError,
    });
  }

  // En PUT, la descripción debe estar presente.
  if (description === undefined) {
    return res.status(400).json({
      message: 'Project description is required',
    });
  }

  const descriptionError = validateDescription(description);

  if (descriptionError) {
    return res.status(400).json({
      message: descriptionError,
    });
  }

  // En PUT, el estado también debe estar presente.
  if (status === undefined) {
    return res.status(400).json({
      message: 'Project status is required',
    });
  }

  const statusError = validateStatus(status);

  if (statusError) {
    return res.status(400).json({
      message: statusError,
    });
  }

  req.body.name = name.trim();

  next();
}
