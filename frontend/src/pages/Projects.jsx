// Projects.jsx
import { useCallback, useEffect, useState } from 'react';

import {
  FolderKanban,
  Plus,
  X,
  Pencil,
} from 'lucide-react';

import {
  getProjects,
  createProject,
  updateProject,
} from '../services/project.service';

import { getTasks } from '../services/task.service';

const statusConfig = {
  active: {
    label: 'En progreso',
    color: 'purple',
  },
  completed: {
    label: 'Completado',
    color: 'green',
  },
  paused: {
    label: 'Pausado',
    color: 'blue',
  },
};

const taskStatusConfig = {
  pending: {
    label: 'Pendiente',
    color: 'pending',
  },
  in_progress: {
    label: 'En progreso',
    color: 'progress',
  },
  completed: {
    label: 'Completada',
    color: 'completed',
  },
};

const priorityConfig = {
  low: {
    label: 'Baja',
    color: 'low',
  },
  medium: {
    label: 'Media',
    color: 'medium',
  },
  high: {
    label: 'Alta',
    color: 'high',
  },
};

function formatDueDate(date) {
  if (!date) {
    return 'Sin fecha';
  }

  const [year, month, day] = String(date)
    .slice(0, 10)
    .split('-');

  if (!year || !month || !day) {
    return 'Sin fecha';
  }

  return `${day}/${month}/${year}`;
}

const initialForm = {
  name: '',
  description: '',
  status: 'active',
};

function Projects() {
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProjectId, setEditingProjectId] = useState(null);

  const [formData, setFormData] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  // Cargar proyectos y tareas.
const loadProjects = useCallback(async () => {
  try {
    setLoading(true);
    setError('');

    // Obtener ambos recursos en paralelo.
    const [projectsData, tasksData] = await Promise.all([
      getProjects(),
      getTasks(),
    ]);

    setProjects(projectsData);
    setTasks(tasksData);
    } catch (err) {
      setError(
        err.message || 'No se pudieron cargar los proyectos y sus tareas.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
  loadProjects();

  // Actualizar las tarjetas cuando cambien las tareas.
  function handleTasksUpdated() {
    loadProjects();
  }

  window.addEventListener(
    'devtasks:tasks-updated',
    handleTasksUpdated
  );

  return () => {
    window.removeEventListener(
      'devtasks:tasks-updated',
      handleTasksUpdated
    );
  };
  }, [loadProjects]);

  // Actualizar los campos del formulario.
  function handleInputChange(event) {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  }

  // Abrir el formulario para crear.
  function openCreateModal() {
    setEditingProjectId(null);
    setFormData(initialForm);
    setFormError('');
    setIsModalOpen(true);
  }

  // Abrir el formulario para editar.
  function openEditModal(project) {
    setEditingProjectId(project.id);

    setFormData({
      name: project.name || '',
      description: project.description || '',
      status: project.status || 'active',
    });

    setFormError('');
    setIsModalOpen(true);
  }

  // Cerrar el formulario.
  function closeModal() {
    if (saving) return;

    setIsModalOpen(false);
    setEditingProjectId(null);
    setFormData(initialForm);
    setFormError('');
  }

  // Crear o actualizar un proyecto.
  async function handleSubmit(event) {
    event.preventDefault();

    try {
      setSaving(true);
      setFormError('');

      const projectData = {
        name: formData.name.trim(),
        description: formData.description.trim() || null,
        status: formData.status,
      };

      if (editingProjectId !== null) {
        // Actualizar proyecto existente.
        await updateProject(editingProjectId, projectData);
      } else {
        // Crear proyecto nuevo.
        await createProject(projectData);
      }

      // Obtener los datos actualizados desde la API.
      await loadProjects();

      setIsModalOpen(false);
      setEditingProjectId(null);
      setFormData(initialForm);
    } catch (err) {
      setFormError(
        err.message || 'No se pudo guardar el proyecto.'
      );
    } finally {
      setSaving(false);
    }
  }

  const isEditing = editingProjectId !== null;

  // Agrupar las tareas utilizando el ID del proyecto.
const tasksByProject = tasks.reduce((grouped, task) => {
  const projectId = String(task.project_id);

  if (!grouped[projectId]) {
    grouped[projectId] = [];
  }

  grouped[projectId].push(task);

  return grouped;
  }, {});

  return (
    <section className="content-page">

      {/* ENCABEZADO */}
      <div className="page-heading">
        <div>
          <h2>Mis proyectos</h2>
          <p>
            Organiza y controla el progreso de tus proyectos.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={openCreateModal}
          disabled={loading}
        >
          <Plus size={18} />
          Nuevo proyecto
        </button>
      </div>

      {/* CARGANDO */}
      {loading && (
        <div className="dashboard-panel">
          <p>Cargando proyectos...</p>
        </div>
      )}

      {/* ERROR */}
      {error && (
        <div className="dashboard-panel">
          <p role="alert">
            Error al cargar los proyectos: {error}
          </p>

          <button
            className="secondary-button"
            onClick={loadProjects}
          >
            Reintentar
          </button>
        </div>
      )}

      {/* ESTADO VACÍO */}
      {!loading && !error && projects.length === 0 && (
        <div className="dashboard-panel">
          <p>Todavía no tienes proyectos registrados.</p>
        </div>
      )}

      {/* TARJETAS DE PROYECTOS */}
      {!loading && !error && projects.length > 0 && (
        <div className="project-cards">

          {projects.map((project) => {
            const status = statusConfig[project.status] || {
              label: project.status,
              color: 'blue',
            };

            return (
              <article
                className="dashboard-panel project-card"
                key={project.id}
              >
                <div className="project-card-header">
                  <div className={`stat-icon ${status.color}`}>
                    <FolderKanban size={21} />
                  </div>

                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => openEditModal(project)}
                    aria-label={`Editar proyecto ${project.name}`}
                    title="Editar proyecto"
                  >
                    <Pencil size={16} />
                    Editar
                  </button>
                </div>

                <span className={`status-badge ${status.color}`}>
                  {status.label}
                </span>

                <h3>{project.name}</h3>

                <p>
                  {project.description || 'Sin descripción.'}
                </p>

                {/* TAREAS DEL PROYECTO */}
                {(() => {
                  const projectTasks = tasksByProject[String(project.id)] || [];

                  const completedTasks = projectTasks.filter(
                    (task) => task.status === 'completed'
                  ).length;

                  const visibleTasks = projectTasks.slice(0, 3);
                  const remainingTasks = projectTasks.length - visibleTasks.length;

                  return (
                    <div className="project-tasks">

                      <div className="project-tasks-header">
                        <h4>Tareas</h4>

                        <span className="project-task-summary">
                          {completedTasks}/{projectTasks.length} completadas
                        </span>
                      </div>

                      {projectTasks.length === 0 ? (
                        <p className="project-tasks-empty">
                          Este proyecto todavía no tiene tareas.
                        </p>
                      ) : (
                        <>
                          <div className="project-task-list">

                            {visibleTasks.map((task) => {
                              const taskStatus = taskStatusConfig[task.status] || {
                                label: task.status,
                                color: 'pending',
                              };

                              const priority = priorityConfig[task.priority] || {
                                label: task.priority,
                                color: 'medium',
                              };

                              return (
                                <div
                                  className="project-task-item"
                                  key={task.id}
                                >
                                  <div className="project-task-main">
                                    <span className="project-task-name">
                                      {task.title}
                                    </span>

                                    <div className="project-task-meta">

                                      <span className={`task-status-badge ${taskStatus.color}`}>
                                        {taskStatus.label}
                                      </span>

                                      <span className={`task-priority ${priority.color}`}>
                                        {priority.label}
                                      </span>

                                    </div>
                                  </div>

                                  <span className="project-task-date">
                                    {formatDueDate(task.due_date)}
                                  </span>
                                </div>
                              );
                            })}

                          </div>

                          {remainingTasks > 0 && (
                            <p className="project-task-more">
                              + {remainingTasks} tareas más
                            </p>
                          )}
                        </>
                      )}

                    </div>
                  );
                })()}
              </article>
            );
          })}

        </div>
      )}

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
            aria-labelledby="project-modal-title"
          >
            <div className="modal-header">
              <div>
                <h2 id="project-modal-title">
                  {isEditing ? 'Editar proyecto' : 'Nuevo proyecto'}
                </h2>

                <p>
                  {isEditing
                    ? 'Modifica los datos del proyecto.'
                    : 'Completa los datos para registrar un proyecto.'}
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
                <label htmlFor="project-name">
                  Nombre del proyecto
                </label>

                <input
                  id="project-name"
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Ej. Mi nuevo proyecto"
                  maxLength={120}
                  required
                  autoFocus
                  disabled={saving}
                />
              </div>

              <div className="form-group">
                <label htmlFor="project-description">
                  Descripción
                </label>

                <textarea
                  id="project-description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Describe brevemente el proyecto..."
                  rows={4}
                  disabled={saving}
                />
              </div>

              <div className="form-group">
                <label htmlFor="project-status">
                  Estado
                </label>

                <select
                  id="project-status"
                  name="status"
                  value={formData.status}
                  onChange={handleInputChange}
                  disabled={saving}
                >
                  <option value="active">En progreso</option>
                  <option value="completed">Completado</option>
                  <option value="paused">Pausado</option>
                </select>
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
                      : 'Crear proyecto'}
                </button>
              </div>

            </form>
          </section>
        </div>
      )}

    </section>
  );
}

export default Projects;
