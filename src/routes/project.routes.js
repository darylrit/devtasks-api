import { Router } from "express";

const router = Router();

// Obtener todos los proyectos.
router.get('/', (req, res) => {
    return res.status(501).json({
        message: 'Get all projects - Not implemented yet',
    });
});

// Obtener un proyecto por su ID.
router.get('/:id', (req, res) => {
    return res.status(501).json({
        message: 'Get project by ID - Not implemented yet',
    });
});

// Crear un proyecto.
router.post('/', (req, res) => {
  return res.status(501).json({
    message: 'Create project - Not implemented yet',
  });
});

// Actualizar un proyecto.
router.put('/:id', (req, res) => {
  return res.status(501).json({
    message: 'Update project - Not implemented yet',
  });
});

// Eliminar un proyecto.
router.delete('/:id', (req, res) => {
  return res.status(501).json({
    message: 'Delete project - Not implemented yet',
  });
});

export default router;