
/**
 * Middleware para gestionar rutas inexistentes.
 */
export function notFoundHandler(req, res, next) {
  const error = new Error(
    `Route not found: ${req.method} ${req.originalUrl}`
  );

  error.statusCode = 404;

  next(error);
}

/**
 * Middleware centralizado para gestionar errores.
 */
export function errorHandler(error, req, res, next) {
  // Si ya se enviaron las cabeceras HTTP, delegar a Express.
  if (res.headersSent) {
    return next(error);
  }

  // Registrar el error para poder investigarlo.
  console.error({
    message: error.message,
    method: req.method,
    url: req.originalUrl,
    stack: error.stack,
  });

  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({
      message: 'Invalid JSON format',
    });
  }

  // Obtener el código HTTP o utilizar 500 por defecto.
  const statusCode =
    Number.isInteger(error.statusCode) &&
    error.statusCode >= 400 &&
    error.statusCode <= 599
      ? error.statusCode
      : 500;

  // No revelar detalles internos cuando se trata de errores del servidor.
  const message =
    statusCode >= 500
      ? 'Internal server error'
      : error.message;

  return res.status(statusCode).json({
    message,
  });
}
