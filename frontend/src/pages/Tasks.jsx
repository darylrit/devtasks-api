// Tasks.jsx
import { useEffect, useState } from 'react';

import {
  Plus,
  ListTodo,
  Filter,
  X,
  RotateCcw,
  Pencil,
  Trash2,
} from 'lucide-react';

import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
} from '../services/task.service';

import { getProjects } from '../services/project.service';

// Traducción de estados.
const statusConfig = {
  pending: {
    label: 'Pendiente',
    color: 'orange',
  },
  in_progress: {
    label: 'En progreso',
    color: 'blue',
  },
  completed: {
    label: 'Completada',
    color: 'green',
  },
};

// Traducción de prioridades.
const priorityConfig = {
  low: {
    label: 'Baja',
    color: 'baja',
  },
  medium: {
    label: 'Media',
    color: 'media',
  },
  high: {
    label: 'Alta',
    color: 'alta',
  },
};

const initialForm = {
  title: '',
  description: '',
  project_id: '',
  priority: 'medium',
  status: 'pending',
  due_date: '',
};

const initialFilters = {
  project_id: '',
  status: '',
  priority: '',
};

function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState(null);

  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [formData, setFormData] = useState(initialForm);
  // Controlar qué tarea se está eliminando.
  const [deletingTaskId, setDeletingTaskId] = useState(null);

  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState(initialFilters);
  const [appliedFilters, setAppliedFilters] = useState(initialFilters);

  // Obtener la fecha actual en formato YYYY-MM-DD,
  // utilizando la zona horaria local del navegador.
  function getTodayDate() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  // Formatear una fecha YYYY-MM-DD para mostrarla en la tabla.
  function formatDueDate(date) {
    if (!date) return 'Sin fecha';

    const [year, month, day] = String(date)
      .slice(0, 10)
      .split('-');

    return `${day}/${month}/${year}`;
  }

  // Cargar proyectos y tareas.
  useEffect(() => {
    let isMounted = true;

    async function loadData() {
      try {
        setLoading(true);
        setError('');

        const [tasksData, projectsData] = await Promise.all([
          getTasks(),
          getProjects(),
        ]);

        if (!isMounted) return;

        setTasks(tasksData);
        setProjects(projectsData);
      } catch (err) {
        if (isMounted) {
          setError(
            err.message || 'No se pudieron cargar los datos.'
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadData();

    return () => {
      isMounted = false;
    };
  }, []);

  // Actualizar campos del formulario.
  function handleInputChange(event) {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  }

  // Actualizar campos de filtros.
  function handleFilterChange(event) {
    const { name, value } = event.target;

    setFilters((previousFilters) => ({
      ...previousFilters,
      [name]: value,
    }));
  }

  // Abrir formulario para crear una tarea.
  function openCreateModal() {
    setEditingTaskId(null);
    setFormData({
      ...initialForm,
      project_id: projects.length > 0
        ? String(projects[0].id)
        : '',
    });

    setFormError('');
    setIsModalOpen(true);
  }

  // Abrir formulario para editar una tarea.
  function openEditModal(task) {
    setEditingTaskId(task.id);

    setFormData({
      title: task.title || '',
      description: task.description || '',
      project_id: String(task.project_id),
      priority: task.priority || 'medium',
      status: task.status || 'pending',
      due_date: task.due_date
        ? String(task.due_date).slice(0, 10)
        : '',
    });

    setFormError('');
    setIsModalOpen(true);
  }

  // Cerrar formulario.
  function closeModal() {
    if (saving) return;

    setIsModalOpen(false);
    setEditingTaskId(null);
    setFormData(initialForm);
    setFormError('');
  }

  // Crear o actualizar una tarea.
  async function handleSubmit(event) {
    event.preventDefault();

    try {
      setSaving(true);
      setFormError('');

      const taskData = {
        title: formData.title.trim(),
        description: formData.description.trim() || null,
        project_id: Number(formData.project_id),
        priority: formData.priority,
        status: formData.status,
        due_date: formData.due_date || null,
      };

      if (editingTaskId !== null) {
        // Actualizar tarea existente.
        await updateTask(editingTaskId, taskData);
      } else {
        // Crear una tarea nueva.
        await createTask(taskData);
      }

      // Recargar las tareas conservando los filtros aplicados.
      const updatedTasks = await getTasks(appliedFilters);

      setTasks(updatedTasks);

      setIsModalOpen(false);
      setEditingTaskId(null);
      setFormData(initialForm);
    } catch (err) {
      setFormError(
        err.message || 'No se pudo guardar la tarea.'
      );
    } finally {
      setSaving(false);
    }
  }

  // Eliminar una tarea.
async function handleDeleteTask(task) {
  const confirmed = window.confirm(
    `¿Estás seguro de que deseas eliminar la tarea "${task.title}"? Esta acción no se puede deshacer.`
  );

  if (!confirmed) return;

  try {
    setDeletingTaskId(task.id);
    setError('');

    await deleteTask(task.id);

    // Actualizar la lista sin modificar los filtros aplicados.
      setTasks((previousTasks) =>
        previousTasks.filter(
          (currentTask) => currentTask.id !== task.id
        )
      );

    } catch (err) {
      setError(
        err.message || 'No se pudo eliminar la tarea.'
      );
    } finally {
      setDeletingTaskId(null);
    }
  }

  // Aplicar filtros.
  async function applyFilters() {
    try {
      setLoading(true);
      setError('');

      const activeFilters = {
        project_id: filters.project_id,
        status: filters.status,
        priority: filters.priority,
      };

      const filteredTasks = await getTasks(activeFilters);

      setTasks(filteredTasks);
      setAppliedFilters(activeFilters);
    } catch (err) {
      setError(
        err.message || 'No se pudieron aplicar los filtros.'
      );
    } finally {
      setLoading(false);
    }
  }

  // Restablecer filtros.
  async function clearFilters() {
    try {
      setLoading(true);
      setError('');

      const allTasks = await getTasks();

      setTasks(allTasks);
      setFilters(initialFilters);
      setAppliedFilters(initialFilters);
    } catch (err) {
      setError(
        err.message || 'No se pudieron cargar las tareas.'
      );
    } finally {
      setLoading(false);
    }
  }

  // Relacionar tareas con sus proyectos.
  const projectMap = new Map(
    projects.map((project) => [
      String(project.id),
      project.name,
    ])
  );

  const hasActiveFilters = Object.values(appliedFilters).some(
    (value) => value !== ''
  );

  const isEditing = editingTaskId !== null;

  // Fecha mínima permitida en el formulario.
  // Al crear, no se permiten fechas anteriores a hoy.
  // Al editar, se permite conservar una fecha vencida.
  const minDueDate = isEditing
    ? formData.due_date && formData.due_date < getTodayDate()
      ? formData.due_date
      : getTodayDate()
    : getTodayDate();

  return (
    <section className="content-page">

      {/* ENCABEZADO */}
      <div className="page-heading">
        <div>
          <h2>Mis tareas</h2>
          <p>
            Consulta y organiza las tareas de tus proyectos.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={openCreateModal}
          disabled={loading || projects.length === 0}
        >
          <Plus size={18} />
          Nueva tarea
        </button>
      </div>

      {/* BARRA DE HERRAMIENTAS */}
      <div className="task-toolbar">
        <div className="task-count">
          <ListTodo size={19} />

          <span>
            {tasks.length} {tasks.length === 1 ? 'tarea' : 'tareas'}
          </span>
        </div>

        <button
          className="secondary-button"
          onClick={() => setShowFilters((previous) => !previous)}
        >
          <Filter size={17} />
          Filtros
        </button>
      </div>

      {/* FILTROS */}
      {showFilters && (
        <div className="dashboard-panel task-filters">

          <div className="form-group">
            <label htmlFor="filter-project">Proyecto</label>

            <select
              id="filter-project"
              name="project_id"
              value={filters.project_id}
              onChange={handleFilterChange}
            >
              <option value="">Todos los proyectos</option>

              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="filter-status">Estado</label>

            <select
              id="filter-status"
              name="status"
              value={filters.status}
              onChange={handleFilterChange}
            >
              <option value="">Todos los estados</option>
              <option value="pending">Pendiente</option>
              <option value="in_progress">En progreso</option>
              <option value="completed">Completada</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="filter-priority">Prioridad</label>

            <select
              id="filter-priority"
              name="priority"
              value={filters.priority}
              onChange={handleFilterChange}
            >
              <option value="">Todas las prioridades</option>
              <option value="low">Baja</option>
              <option value="medium">Media</option>
              <option value="high">Alta</option>
            </select>
          </div>

          <div className="filter-actions">
            <button
              className="primary-button"
              onClick={applyFilters}
              disabled={loading}
            >
              Aplicar filtros
            </button>

            <button
              className="secondary-button"
              onClick={clearFilters}
              disabled={loading}
            >
              <RotateCcw size={16} />
              Limpiar
            </button>
          </div>

        </div>
      )}

      {/* ERRORES */}
      {error && (
        <div className="dashboard-panel">
          <p role="alert">Error: {error}</p>
        </div>
      )}

      {/* TABLA DE TAREAS */}
      <div className="dashboard-panel tasks-table-panel">

        {loading ? (
          <p>Cargando tareas...</p>
        ) : tasks.length === 0 ? (
          <div className="empty-tasks">
            <ListTodo size={36} />

            <h3>
              {hasActiveFilters
                ? 'No hay tareas que coincidan con los filtros.'
                : 'Todavía no tienes tareas.'}
            </h3>

            <p>
              {hasActiveFilters
                ? 'Prueba modificando los filtros seleccionados.'
                : 'Crea tu primera tarea para comenzar a organizar tu trabajo.'}
            </p>
          </div>
        ) : (
          <div className="tasks-table">

            <div className="tasks-table-row tasks-table-header">
              <span>Tarea</span>
              <span>Proyecto</span>
              <span>Fecha límite</span>
              <span>Prioridad</span>
              <span>Estado</span>
              <span>Acciones</span>
            </div>

            {tasks.map((task) => {
              const status = statusConfig[task.status] || {
                label: task.status,
                color: 'blue',
              };

              const priority = priorityConfig[task.priority] || {
                label: task.priority,
                color: 'media',
              };

              return (
                <div
                  className="tasks-table-row"
                  key={task.id}
                >
                  <strong>{task.title}</strong>

                  <span>
                    {projectMap.get(String(task.project_id)) ||
                      'Proyecto no encontrado'}
                  </span>

                  <span>
                    {formatDueDate(task.due_date)}
                  </span>

                  <span>
                    <span className={`priority ${priority.color}`}>
                      {priority.label}
                    </span>
                  </span>

                  <span>
                    <span className={`status-badge ${status.color}`}>
                      {status.label}
                    </span>
                  </span>

                  <span className="task-actions">
                    <button
                      type="button"
                      className="secondary-button"
                      onClick={() => openEditModal(task)}
                      aria-label={`Editar tarea ${task.title}`}
                      title="Editar tarea"
                      disabled={deletingTaskId !== null}
                    >
                      <Pencil size={16} />
                      Editar
                    </button>

                    <button
                      type="button"
                      className="task-delete-button"
                      onClick={() => handleDeleteTask(task)}
                      aria-label={`Eliminar tarea ${task.title}`}
                      title="Eliminar tarea"
                      disabled={deletingTaskId !== null}
                    >
                      <Trash2 size={17} />
                    </button>
                  </span>
                </div>
              );
            })}

          </div>
        )}

      </div>

      {/* MODAL DE CREACIÓN Y EDICIÓN */}
      {isModalOpen && (
        <div
          className="modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeModal();
            }
          }}
        >
          <section
            className="project-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="task-modal-title"
          >

            <div className="modal-header">
              <div>
                <h2 id="task-modal-title">
                  {isEditing ? 'Editar tarea' : 'Nueva tarea'}
                </h2>

                <p>
                  {isEditing
                    ? 'Modifica los datos de la tarea.'
                    : 'Completa los datos para registrar una tarea.'}
                </p>
              </div>

              <button
                type="button"
                className="modal-close-button"
                onClick={closeModal}
                disabled={saving}
                aria-label="Cerrar formulario"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>

              <div className="form-group">
                <label htmlFor="task-title">
                  Nombre de la tarea
                </label>

                <input
                  id="task-title"
                  name="title"
                  type="text"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="Ej. Implementar autenticación"
                  maxLength={150}
                  required
                  disabled={saving}
                />
              </div>

              <div className="form-group">
                <label htmlFor="task-description">
                  Descripción
                </label>

                <textarea
                  id="task-description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Describe brevemente la tarea..."
                  rows={3}
                  disabled={saving}
                />
              </div>

              <div className="form-group">
                <label htmlFor="task-project">
                  Proyecto
                </label>

                <select
                  id="task-project"
                  name="project_id"
                  value={formData.project_id}
                  onChange={handleInputChange}
                  required
                  disabled={saving}
                >
                  <option value="">Selecciona un proyecto</option>

                  {projects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="task-priority">
                  Prioridad
                </label>

                <select
                  id="task-priority"
                  name="priority"
                  value={formData.priority}
                  onChange={handleInputChange}
                  disabled={saving}
                >
                  <option value="low">Baja</option>
                  <option value="medium">Media</option>
                  <option value="high">Alta</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="task-status">
                  Estado
                </label>

                <select
                  id="task-status"
                  name="status"
                  value={formData.status}
                  onChange={handleInputChange}
                  disabled={saving}
                >
                  <option value="pending">Pendiente</option>
                  <option value="in_progress">En progreso</option>
                  <option value="completed">Completada</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="task-due-date">
                  Fecha límite (opcional)
                </label>

                <input
                  id="task-due-date"
                  name="due_date"
                  type="date"
                  value={formData.due_date}
                  min={minDueDate}
                  onChange={handleInputChange}
                  disabled={saving}
                />
              </div>

              {formError && (
                <p className="form-error" role="alert">
                  {formError}
                </p>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={saving}
                >
                  {saving
                    ? 'Guardando...'
                    : isEditing
                      ? 'Guardar cambios'
                      : 'Crear tarea'}
                </button>
              </div>

            </form>

          </section>
        </div>
      )}

    </section>
  );
}

export default Tasks;
