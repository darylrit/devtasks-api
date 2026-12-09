
import { FolderKanban, Plus, ArrowUpRight } from 'lucide-react';

const projects = [
  {
    id: 1,
    name: 'DevTasks API',
    description: 'API para administrar proyectos y tareas.',
    status: 'En progreso',
    tasks: 18,
    completed: 12,
    color: 'purple',
  },
  {
    id: 2,
    name: 'StockMaster',
    description: 'Sistema de gestión de inventario.',
    status: 'En progreso',
    tasks: 20,
    completed: 8,
    color: 'blue',
  },
  {
    id: 3,
    name: 'Java Enterprise API',
    description: 'Aplicación empresarial desarrollada con Java.',
    status: 'Completado',
    tasks: 15,
    completed: 15,
    color: 'green',
  },
];

function Projects() {
  return (
    <section className="content-page">
      <div className="page-heading">
        <div>
          <h2>Mis proyectos</h2>
          <p>Organiza y controla el progreso de tus proyectos.</p>
        </div>

        <button className="primary-button">
          <Plus size={18} />
          Nuevo proyecto
        </button>
      </div>

      <div className="project-cards">
        {projects.map((project) => {
          const progress = Math.round(
            (project.completed / project.tasks) * 100
          );

          return (
            <article className="dashboard-panel project-card" key={project.id}>
              <div className="project-card-header">
                <div className={`stat-icon ${project.color}`}>
                  <FolderKanban size={21} />
                </div>

                <button className="icon-button" aria-label="Ver proyecto">
                  <ArrowUpRight size={19} />
                </button>
              </div>

              <span className={`status-badge ${project.color}`}>
                {project.status}
              </span>

              <h3>{project.name}</h3>
              <p>{project.description}</p>

              <div className="progress-info">
                <span>{project.completed} de {project.tasks} tareas</span>
                <strong>{progress}%</strong>
              </div>

              <div className="progress-track">
                <div
                  className={`progress-fill ${project.color}`}
                  style={{ width: `${progress}%` }}
                />
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default Projects;
