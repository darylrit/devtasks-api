
import { Plus, ListTodo, Filter } from 'lucide-react';

const tasks = [
  {
    id: 1,
    title: 'Implementar autenticación',
    project: 'DevTasks API',
    priority: 'Alta',
    status: 'Pendiente',
  },
  {
    id: 2,
    title: 'Diseñar el dashboard',
    project: 'DevTasks API',
    priority: 'Media',
    status: 'En progreso',
  },
  {
    id: 3,
    title: 'Crear tablas de inventario',
    project: 'StockMaster',
    priority: 'Alta',
    status: 'Pendiente',
  },
  {
    id: 4,
    title: 'Implementar conexión con MySQL',
    project: 'Java Enterprise API',
    priority: 'Baja',
    status: 'Completada',
  },
];

function Tasks() {
  return (
    <section className="content-page">
      <div className="page-heading">
        <div>
          <h2>Mis tareas</h2>
          <p>Consulta y organiza las tareas de tus proyectos.</p>
        </div>

        <button className="primary-button">
          <Plus size={18} />
          Nueva tarea
        </button>
      </div>

      <div className="task-toolbar">
        <div className="task-count">
          <ListTodo size={19} />
          <span>{tasks.length} tareas de ejemplo</span>
        </div>

        <button className="secondary-button">
          <Filter size={17} />
          Filtros
        </button>
      </div>

      <div className="dashboard-panel tasks-table-panel">
        <div className="tasks-table">
          <div className="tasks-table-row tasks-table-header">
            <span>Tarea</span>
            <span>Proyecto</span>
            <span>Prioridad</span>
            <span>Estado</span>
          </div>

          {tasks.map((task) => (
            <div className="tasks-table-row" key={task.id}>
              <strong>{task.title}</strong>
              <span>{task.project}</span>

              <span>
                <span className={`priority ${task.priority.toLowerCase()}`}>
                  {task.priority}
                </span>
              </span>

              <span>
                <span className={`status-badge ${
                  task.status === 'Completada'
                    ? 'green'
                    : task.status === 'En progreso'
                      ? 'blue'
                      : 'orange'
                }`}>
                  {task.status}
                </span>
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Tasks;
