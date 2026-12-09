
import {
  FolderKanban,
  CheckCircle2,
  Clock3,
  ListTodo,
  ArrowUpRight,
  Circle,
} from 'lucide-react';

const stats = [
  {
    title: 'Total de proyectos',
    value: '12',
    detail: 'Proyectos registrados',
    icon: FolderKanban,
    color: 'purple',
  },
  {
    title: 'Tareas completadas',
    value: '48',
    detail: 'Tareas finalizadas',
    icon: CheckCircle2,
    color: 'green',
  },
  {
    title: 'Tareas pendientes',
    value: '16',
    detail: 'Por completar',
    icon: Clock3,
    color: 'orange',
  },
  {
    title: 'Total de tareas',
    value: '64',
    detail: 'En todos los proyectos',
    icon: ListTodo,
    color: 'blue',
  },
];

const projects = [
  {
    name: 'DevTasks API',
    description: 'API para gestión de proyectos y tareas',
    progress: 75,
    status: 'En progreso',
    color: 'purple',
  },
  {
    name: 'StockMaster',
    description: 'Sistema de gestión de inventario',
    progress: 40,
    status: 'En progreso',
    color: 'blue',
  },
  {
    name: 'Java Enterprise API',
    description: 'Aplicación empresarial con Java',
    progress: 100,
    status: 'Completado',
    color: 'green',
  },
];

const tasks = [
  {
    title: 'Implementar autenticación',
    project: 'DevTasks API',
    priority: 'Alta',
    status: 'Pendiente',
  },
  {
    title: 'Diseñar el dashboard',
    project: 'DevTasks API',
    priority: 'Media',
    status: 'En progreso',
  },
  {
    title: 'Crear esquema de inventario',
    project: 'StockMaster',
    priority: 'Alta',
    status: 'Pendiente',
  },
];

function Dashboard() {
  return (
    <div className="dashboard">
      <section className="stats-grid">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <article className="stat-card" key={stat.title}>
              <div className={`stat-icon ${stat.color}`}>
                <Icon size={21} />
              </div>

              <p className="stat-title">{stat.title}</p>
              <h2>{stat.value}</h2>
              <span className="stat-detail">{stat.detail}</span>
            </article>
          );
        })}
      </section>

      <section className="dashboard-grid">
        <div className="dashboard-panel projects-panel">
          <div className="panel-header">
            <div>
              <h2>Proyectos recientes</h2>
              <p>Estado de tus últimos proyectos</p>
            </div>

            <button className="text-button">
              Ver todos <ArrowUpRight size={16} />
            </button>
          </div>

          <div className="project-list">
            {projects.map((project) => (
              <article className="project-item" key={project.name}>
                <div className="project-top">
                  <div>
                    <h3>{project.name}</h3>
                    <p>{project.description}</p>
                  </div>

                  <span className={`status-badge ${project.color}`}>
                    {project.status}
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
            ))}
          </div>
        </div>

        <div className="dashboard-panel tasks-panel">
          <div className="panel-header">
            <div>
              <h2>Tareas recientes</h2>
              <p>Actividad pendiente</p>
            </div>

            <button className="text-button">
              Ver todas <ArrowUpRight size={16} />
            </button>
          </div>

          <div className="task-list">
            {tasks.map((task) => (
              <article className="task-item" key={task.title}>
                <div className="task-indicator">
                  <Circle size={18} />
                </div>

                <div className="task-content">
                  <h3>{task.title}</h3>
                  <p>{task.project}</p>

                  <div className="task-meta">
                    <span className={`priority ${task.priority.toLowerCase()}`}>
                      {task.priority}
                    </span>

                    <span>{task.status}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <div className="demo-notice">
        Los datos mostrados son temporales y se reemplazarán por información
        de la API cuando conectemos el frontend con el backend.
      </div>
    </div>
  );
}

export default Dashboard;
