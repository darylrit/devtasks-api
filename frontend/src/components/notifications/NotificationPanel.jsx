
import './notification-panel.css';

function formatDueDate(date) {
  const [year, month, day] = String(date)
    .slice(0, 10)
    .split('-')
    .map(Number);

  return new Intl.DateTimeFormat('es-UY', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(year, month - 1, day));
}

const notificationLabels = {
  overdue: 'Vencida',
  today: 'Vence hoy',
  tomorrow: 'Vence mañana',
  upcoming: 'Próximo vencimiento',
};

function NotificationPanel({
  isOpen,
  onClose,
  notifications = [],
  loading = false,
  error = '',
}) {
  if (!isOpen) {
    return null;
  }

  return (
    <>
      <div
        className="notification-overlay"
        onClick={onClose}
      />

      <section
        className="notification-panel"
        aria-label="Panel de notificaciones"
      >
        <div className="notification-panel-header">
          <div>
            <h2>Notificaciones</h2>
            <span>{notifications.length} pendientes</span>
          </div>

          <button
            type="button"
            className="notification-close"
            onClick={onClose}
            aria-label="Cerrar notificaciones"
          >
            ×
          </button>
        </div>

        <div className="notification-list">
          {loading && (
            <p className="notification-empty">
              Cargando notificaciones...
            </p>
          )}

          {!loading && error && (
            <p className="notification-empty" role="alert">
              {error}
            </p>
          )}

          {!loading && !error && notifications.length === 0 && (
            <div className="notification-empty">
              <p>No tienes notificaciones por el momento.</p>
            </div>
          )}

          {!loading && !error && notifications.map((notification) => (
            <article
              className={`notification-item ${notification.type}`}
              key={notification.id}
            >
              <div className="notification-item-indicator" />

              <div className="notification-item-content">
                <span className="notification-type">
                  {notificationLabels[notification.type]}
                </span>

                <h3>{notification.taskTitle}</h3>

                <p>{notification.message}</p>

                <span className="notification-project">
                  Proyecto: {notification.projectName}
                </span>

                <span className="notification-date">
                  Fecha límite: {formatDueDate(notification.dueDate)}
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

export default NotificationPanel;
