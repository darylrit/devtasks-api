
import express from 'express';
import helmet from 'helmet';

import healthRoutes from './routes/health.routes.js';
import projectRoutes from './routes/project.routes.js';

import {
  notFoundHandler,
  errorHandler,
} from './middlewares/error.middleware.js';

const app = express();

// Middlewares generales.
app.use(helmet());
app.use(express.json({ limit: '10kb' }));

app.disable('x-powered-by');

// Rutas.
app.use('/api/health', healthRoutes);
app.use('/api/projects', projectRoutes);

// Manejo de rutas inexistentes.
app.use(notFoundHandler);

// Manejo centralizado de errores.
// Siempre debe registrarse después de las rutas.
app.use(errorHandler);

export default app;
