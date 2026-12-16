import express from 'express';
import cors from 'cors';
import helmet from 'helmet';

import swaggerUi from 'swagger-ui-express';
import swaggerSpec from './config/swagger.js';

import healthRoutes from './routes/health.routes.js';
import projectRoutes from './routes/project.routes.js';
import taskRoutes from './routes/task.routes.js';

import {
  notFoundHandler,
  errorHandler,
} from './middlewares/error.middleware.js';

const app = express();

const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',').map((origin) => origin.trim()).filter(Boolean)
  : null;

const corsOptions = allowedOrigins
  ? {
      origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(new Error('Not allowed by CORS'));
      },
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    }
  : {};

// Middlewares generales.
app.use(cors(corsOptions));
app.use(helmet());
app.use(express.json({ limit: '10kb' }));

app.disable('x-powered-by');

// Documentación Swagger.
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Rutas.
app.use('/api/health', healthRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/tasks', taskRoutes);

// Manejo de rutas inexistentes.
app.use(notFoundHandler);

// Manejo centralizado de errores.
app.use(errorHandler);

export default app;
