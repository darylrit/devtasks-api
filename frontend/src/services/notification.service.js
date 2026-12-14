
import { getTasks } from './task.service';
import { getProjects } from './project.service';

// Devuelve una fecha sin hora, utilizando el calendario local.
function getLocalDate(date = new Date()) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

// Calcula la diferencia entre dos fechas en días.
function getDaysDifference(date1, date2) {
  const millisecondsPerDay = 24 * 60 * 60 * 1000;

  return Math.round(
    (getLocalDate(date1) - getLocalDate(date2)) / millisecondsPerDay
  );
}

// Genera las notificaciones a partir de las tareas actuales.
export async function getNotifications() {
  const [tasks, projects] = await Promise.all([
    getTasks(),
    getProjects(),
  ]);

  const projectMap = new Map(
    projects.map((project) => [String(project.id), project])
  );

  const today = getLocalDate();

  return tasks
    .filter((task) => {
      return (
        task.status !== 'completed' &&
        task.due_date
      );
    })
    .map((task) => {
      // Evitamos interpretar la fecha YYYY-MM-DD como UTC.
      const [year, month, day] = String(task.due_date)
        .slice(0, 10)
        .split('-')
        .map(Number);

      const dueDate = new Date(year, month - 1, day);
      const daysUntilDue = getDaysDifference(dueDate, today);

      let type;
      let message;

      if (daysUntilDue < 0) {
        type = 'overdue';
        message = 'Esta tarea está vencida.';
      } else if (daysUntilDue === 0) {
        type = 'today';
        message = 'Esta tarea vence hoy.';
      } else if (daysUntilDue === 1) {
        type = 'tomorrow';
        message = 'Esta tarea vence mañana.';
      } else if (daysUntilDue <= 3) {
        type = 'upcoming';
        message = `Esta tarea vence dentro de ${daysUntilDue} días.`;
      } else {
        return null;
      }

      const project = projectMap.get(String(task.project_id));

      return {
        id: task.id,
        taskTitle: task.title,
        projectName: project?.name || 'Proyecto desconocido',
        dueDate: task.due_date,
        daysUntilDue,
        type,
        message,
      };
    })
    .filter(Boolean)
    .sort((a, b) => a.daysUntilDue - b.daysUntilDue);
}
