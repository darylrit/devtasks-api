
import { useEffect, useState } from 'react';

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

const initialForm = {
  name: '',
  description: '',
  status: 'active',
};

function Projects() {
  const [projects, setProjects] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProjectId, setEditingProjectId] = useState(null);

  const [formData, setFormData] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  // Cargar proyectos.
  async function loadProjects() {
    try {
      setLoading(true);
      setError('');

      const data = await getProjects();

      setProjects(data);
    } catch (err) {
      setError(
        err.message || 'No se pudieron cargar los proyectos.'
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProjects();
  }, []);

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
