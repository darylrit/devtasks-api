
import swaggerJsdoc from 'swagger-jsdoc';

// Configuración general de OpenAPI.
const swaggerOptions = {
    definition: {
        openapi: '3.0.0',

        info: {
            title: 'DevTasks API',
            version: '1.0.0',
            description:
                'REST API for managing projects and tasks.',
        },

        servers: [
            {
                url: 'http://localhost:3000',
                description: 'Development server',
            },
        ],

        tags: [
            {
                name: 'Health',
                description: 'API health check',
            },
            {
                name: 'Projects',
                description: 'Project management operations',
            },
            {
                name: 'Tasks',
                description: 'Task management operations',
            },
        ],
    },

    // Archivos donde swagger-jsdoc buscará
    // los comentarios de documentación.
    apis: ['./src/routes/*.js'],
};

// Generar la especificación OpenAPI.
const swaggerSpec = swaggerJsdoc(swaggerOptions);

export default swaggerSpec;
