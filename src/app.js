
import express from 'express';
import helmet from 'helmet';

import healthRoutes from './routes/health.routes.js';
import projectRoutes from './routes/project.routes.js';

const app = express();

// Middleware de seguridad HTTP.
app.use(helmet());

// Limita el tamaño de los cuerpos JSON recibidos.
app.use(express.json({ limit: '10kb' }));

// Deshabilita la cabecera que identifica Express.
app.disable('x-powered-by');

// Rutas de la API.
app.use('/api/health', healthRoutes);
app.use('/api/projects', projectRoutes);

export default app;
