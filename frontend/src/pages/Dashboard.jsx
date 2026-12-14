// Dashboard.jsx
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';

import {
  FolderKanban,
  CheckCircle2,
  Clock3,
  ListTodo,
  ArrowUpRight,
  Circle,
} from 'lucide-react';

import { getProjects } from '../services/project.service';
import { getTasks } from '../services/task.service';

// Traducción de los estados de los proyectos.
const projectStatusConfig = {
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

// Traducción de los estados de las tareas.
const taskStatusConfig = {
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

// Traducción de las prioridades.
const priorityConfig = {
  high: {
    label: 'Alta',
    color: 'alta',
  },
  medium: {
    label: 'Media',
    color: 'media',
  },
  low: {
    label: 'Baja',
    color: 'baja',
  },
};

function Dashboard() {
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function loadDashboard() {
      try {
        setLoading(true);
        setError('');

        // Consultamos proyectos y tareas en paralelo.
        const [projectsData, tasksData] = await Promise.all([
          getProjects(),
          getTasks(),
        ]);

        if (!isMounted) return;

        setProjects(projectsData);
        setTasks(tasksData);
      } catch (err) {
        if (isMounted) {
          setError(
            err.message || 'No se pudieron cargar los datos del Dashboard.'
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadDashboard();

    return () => {
      isMounted = false;
    };
  }, []);

  // Calculamos las estadísticas utilizando los datos reales.
  const completedTasks = tasks.filter(
  (task) => task.status === 'completed'
  ).length;

  const pendingTasks = tasks.filter(
    (task) => task.status === 'pending'
  ).length;

  const inProgressTasks = tasks.filter(
    (task) => task.status === 'in_progress'
  ).length;

  const stats = [
    {
      title: 'Total de proyectos',
      value: projects.length,
      detail: 'Proyectos registrados',
      icon: FolderKanban,
      color: 'purple',
    },
    {
      title: 'Tareas completadas',
      value: completedTasks,
      detail: 'Tareas finalizadas',
      icon: CheckCircle2,
      color: 'green',
    },
    {
      title: 'Tareas en progreso',
      value: inProgressTasks,
      detail: 'Actualmente en desarrollo',
      icon: Clock3,
      color: 'blue',
    },
    {
      title: 'Tareas pendientes',
      value: pendingTasks,
      detail: 'Por completar',
      icon: Circle,
      color: 'orange',
    },
    {
      title: 'Total de tareas',
      value: tasks.length,
      detail: 'En todos los proyectos',
      icon: ListTodo,
      color: 'blue',
    },
  ];

  // Relacionamos las tareas con sus proyectos.
const projectMap = new Map(
  projects.map((project) => [String(project.id), project])
);

// Agrupamos las tareas por proyecto.
const tasksByProject = new Map();

tasks.forEach((task) => {
  const projectId = String(task.project_id);

  if (!tasksByProject.has(projectId)) {
    tasksByProject.set(projectId, []);
  }

  tasksByProject.get(projectId).push(task);
});


// Calculamos el progreso real de cada proyecto.
const projectsWithProgress = projects.map((project) => {
  const projectTasks = tasksByProject.get(String(project.id)) || [];

  const completed = projectTasks.filter(
    (task) => task.status === 'completed'
  ).length;

  // Un proyecto marcado como completado siempre muestra 100%.
  // Los demás calculan su progreso según las tareas finalizadas.
  let progress = 0;

  if (project.status === 'completed') {
    progress = 100;
  } else if (projectTasks.length > 0) {
    progress = Math.round(
      (completed / projectTasks.length) * 100
    );
  }

  const status = projectStatusConfig[project.status] || {
    label: project.status,
    color: 'blue',
  };

  return {
    ...project,
    progress,
    statusLabel: status.label,
    color: status.color,
  };
});


  // Ordenamos por fecha de creación, de más reciente a más antiguo.
  const recentProjects = [...projectsWithProgress]
    .sort((a, b) => {
      return new Date(b.created_at || 0) - new Date(a.created_at || 0);
    })
    .slice(0, 3);

  const recentTasks = [...tasks]
    .sort((a, b) => {
      return new Date(b.created_at || 0) - new Date(a.created_at || 0);
    })
    .slice(0, 3);

  return (
    <div className="dashboard">

      {/* ESTADÍSTICAS */}
      <section className="stats-grid">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <article className="stat-card" key={stat.title}>
              <div className={`stat-icon ${stat.color}`}>
                <Icon size={21} />
              </div>

              <p className="stat-title">{stat.title}</p>
              <h2>{loading ? '—' : stat.value}</h2>
              <span className="stat-detail">{stat.detail}</span>
            </article>
          );
        })}
      </section>

      {/* MENSAJES DE CARGA Y ERROR */}
      {loading && (
        <div className="dashboard-panel">
          <p>Cargando información del Dashboard...</p>
        </div>
      )}

      {!loading && error && (
        <div className="dashboard-panel">
          <p role="alert">Error: {error}</p>
        </div>
      )}

      {/* CONTENIDO PRINCIPAL */}
      {!loading && !error && (
        <>
          <section className="dashboard-grid">

            {/* PROYECTOS RECIENTES */}
            <div className="dashboard-panel projects-panel">
              <div className="panel-header">
                <div>
                  <h2>Proyectos recientes</h2>
                  <p>Estado de tus últimos proyectos</p>
                </div>

                <button
                  className="text-button"
                  onClick={() => navigate('/projects')}
                >
                  Ver todos <ArrowUpRight size={16} />
                </button>
              </div>

              <div className="project-list">
                {recentProjects.length === 0 ? (
                  <p>No hay proyectos registrados.</p>
                ) : (
                  recentProjects.map((project) => (
                    <article
                      className="project-item"
                      key={project.id}
                    >
                      <div className="project-top">
                        <div>
                          <h3>{project.name}</h3>
                          <p>
                            {project.description || 'Sin descripción.'}
                          </p>
                        </div>

                        <span className={`status-badge ${project.color}`}>
                          {project.statusLabel}
                        </span>
                      </div>

                      <div className="progress-info">
                        <span>Progreso</span>
                        <strong>{project.progress}%</strong>
                      </div>

                      <div className="progress-track">
                        <div
                          className={`progress-fill ${project.color}`}
                          style={{ width: `${project.progress}%` }}
                        ></div>
                      </div>
                    </article>
                  ))
                )}
              </div>
            </div>

            {/* TAREAS RECIENTES */}
            <div className="dashboard-panel tasks-panel">
              <div className="panel-header">
                <div>
                  <h2>Tareas recientes</h2>
                  <p>Últimas tareas registradas</p>
                </div>

                <button
                  className="text-button"
                  onClick={() => navigate('/tasks')}
                >
                  Ver todas <ArrowUpRight size={16} />
                </button>
              </div>

              <div className="task-list">
                {recentTasks.length === 0 ? (
                  <p>No hay tareas registradas.</p>
                ) : (
                  recentTasks.map((task) => {
                    const status = taskStatusConfig[task.status] || {
                      label: task.status,
                      color: 'blue',
                    };

                    const priority = priorityConfig[task.priority] || {
                      label: task.priority,
                      color: 'media',
                    };

                    const project = projectMap.get(
                      String(task.project_id)
                    );

                    return (
                      <article className="task-item" key={task.id}>
                        <div className="task-indicator">
                          <Circle size={18} />
                        </div>

                        <div className="task-content">
                          <h3>{task.title}</h3>
                          <p>
                            {project?.name || 'Proyecto no encontrado'}
                          </p>

                          <div className="task-meta">
                            <span className={`priority ${priority.color}`}>
                              {priority.label}
                            </span>

                            <span>{status.label}</span>
                          </div>
                        </div>
                      </article>
                    );
                  })
                )}
              </div>
            </div>

          </section>

          <div className="demo-notice">
            Información obtenida directamente desde la API de DevTasks.
          </div>
        </>
      )}
    </div>
  );
}

export default Dashboard;
