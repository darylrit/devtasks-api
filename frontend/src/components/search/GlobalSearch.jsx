
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import {
  Search,
  FolderKanban,
  ListTodo,
  X,
  LoaderCircle,
} from 'lucide-react';

import { getProjects } from '../../services/project.service';
import { getTasks } from '../../services/task.service';

import './global-search.css';

function normalizeText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function GlobalSearch({ isOpen, onClose }) {
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Cargar los datos cuando se abre la búsqueda.
  useEffect(() => {
    if (!isOpen) return;

    let cancelled = false;

    async function loadSearchData() {
      try {
        setLoading(true);
        setError('');

        const [projectsData, tasksData] = await Promise.all([
          getProjects(),
          getTasks(),
        ]);

        if (cancelled) return;

        setProjects(projectsData);
        setTasks(tasksData);
      } catch (err) {
        if (!cancelled) {
          setError(
            err.message || 'No se pudieron cargar los datos de búsqueda.'
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadSearchData();

    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  // Cerrar la búsqueda con Escape.
  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  // Filtrar proyectos y tareas según el texto introducido.
  const results = useMemo(() => {
    const normalizedQuery = normalizeText(query);

    if (normalizedQuery.length < 2) {
      return {
        projects: [],
        tasks: [],
      };
    }

    const matchingProjects = projects.filter((project) => {
      const searchableText = normalizeText(
        `${project.name} ${project.description || ''}`
      );

      return searchableText.includes(normalizedQuery);
    });

    const matchingTasks = tasks.filter((task) => {
      const searchableText = normalizeText(
        `${task.title} ${task.description || ''}`
      );

      return searchableText.includes(normalizedQuery);
    });

    return {
      projects: matchingProjects,
      tasks: matchingTasks,
    };
  }, [query, projects, tasks]);

  function handleSelectResult(path) {
    navigate(path);
    setQuery('');
    onClose();
  }

  function handleClose() {
    setQuery('');
    onClose();
  }

  if (!isOpen) return null;

  const hasResults =
    results.projects.length > 0 || results.tasks.length > 0;

  return (
    <div
      className="global-search-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          handleClose();
        }
      }}
    >
      <section
        className="global-search-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Búsqueda global"
      >
        <div className="global-search-input-wrapper">
          <Search size={21} />

          <input
            type="search"
            placeholder="Buscar proyectos y tareas..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            autoFocus
            aria-label="Buscar proyectos y tareas"
          />

          <button
            className="global-search-close"
            onClick={handleClose}
            aria-label="Cerrar búsqueda"
          >
            <X size={19} />
          </button>
        </div>

        <div className="global-search-content">
          {loading && (
            <div className="global-search-message">
              <LoaderCircle size={20} className="search-spinner" />
              <span>Cargando proyectos y tareas...</span>
            </div>
          )}

          {!loading && error && (
            <div className="global-search-message search-error" role="alert">
              {error}
            </div>
          )}

          {!loading && !error && query.trim().length < 2 && (
            <div className="global-search-message">
              Escribe al menos 2 caracteres para buscar.
            </div>
          )}

          {!loading && !error && query.trim().length >= 2 && !hasResults && (
            <div className="global-search-message">
              No se encontraron proyectos ni tareas.
            </div>
          )}

          {!loading && !error && hasResults && (
            <>
              {results.projects.length > 0 && (
                <div className="global-search-section">
                  <h3>Proyectos</h3>

                  {results.projects.map((project) => (
                    <button
                      className="global-search-result"
                      key={`project-${project.id}`}
                      onClick={() => handleSelectResult('/projects')}
                    >
                      <span className="global-search-result-icon project">
                        <FolderKanban size={18} />
                      </span>

                      <span className="global-search-result-text">
                        <strong>{project.name}</strong>
                        <small>
                          {project.description || 'Sin descripción.'}
                        </small>
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {results.tasks.length > 0 && (
                <div className="global-search-section">
                  <h3>Tareas</h3>

                  {results.tasks.map((task) => (
                    <button
                      className="global-search-result"
                      key={`task-${task.id}`}
                      onClick={() => handleSelectResult('/tasks')}
                    >
                      <span className="global-search-result-icon task">
                        <ListTodo size={18} />
                      </span>

                      <span className="global-search-result-text">
                        <strong>{task.title}</strong>
                        <small>
                          {task.description || 'Sin descripción.'}
                        </small>
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        <div className="global-search-footer">
          <span>Busca por nombre o descripción</span>
          <span>ESC para cerrar</span>
        </div>
      </section>
    </div>
  );
}

export default GlobalSearch;
