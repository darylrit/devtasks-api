
import { useEffect, useState } from 'react';
import { Bell, Search } from 'lucide-react';
import { useLocation } from 'react-router';

import GlobalSearch from '../search/GlobalSearch';
import NotificationPanel from '../notifications/NotificationPanel';
import { getNotifications } from '../../services/notification.service';

const pageTitles = {
  '/': 'Dashboard',
  '/projects': 'Proyectos',
  '/tasks': 'Tareas',
  '/settings': 'Configuración',
};

function Header() {
  const location = useLocation();
  const title = pageTitles[location.pathname] || 'DevTasks';

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  const [notifications, setNotifications] = useState([]);
  const [notificationsLoading, setNotificationsLoading] = useState(true);
  const [notificationError, setNotificationError] = useState('');

  async function loadNotifications() {
    try {
      setNotificationsLoading(true);
      setNotificationError('');

      const data = await getNotifications();
      setNotifications(data);
    } catch (error) {
      setNotificationError(
        error.message || 'No se pudieron cargar las notificaciones.'
      );
    } finally {
      setNotificationsLoading(false);
    }
  }

  useEffect(() => {
    loadNotifications();

    function handleTasksUpdated() {
      loadNotifications();
    }

    window.addEventListener('devtasks:tasks-updated', handleTasksUpdated);

    return () => {
      window.removeEventListener(
        'devtasks:tasks-updated',
        handleTasksUpdated
      );
    };
  }, [location.pathname]);

  function openSearch() {
    setIsSearchOpen(true);
    setIsNotificationsOpen(false);
  }

  function closeSearch() {
    setIsSearchOpen(false);
  }

  function toggleNotifications() {
    setIsNotificationsOpen((previous) => !previous);
  }

  function closeNotifications() {
    setIsNotificationsOpen(false);
  }

  return (
    <>
      <header className="header">
        <div className="header-title">
          <h1>{title}</h1>
          <p>Bienvenido de nuevo. Aquí tienes el resumen de tu actividad.</p>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="icon-button"
            aria-label="Buscar"
            onClick={openSearch}
          >
            <Search size={20} />
          </button>

          <button
            type="button"
            className="icon-button notification-button"
            aria-label={`Notificaciones: ${notifications.length}`}
            aria-expanded={isNotificationsOpen}
            onClick={toggleNotifications}
          >
            <Bell size={20} />

            {notifications.length > 0 && (
              <span className="notification-dot"></span>
            )}
          </button>

          <div className="header-avatar">DR</div>
        </div>
      </header>

      <GlobalSearch
        isOpen={isSearchOpen}
        onClose={closeSearch}
      />

      <NotificationPanel
        isOpen={isNotificationsOpen}
        onClose={closeNotifications}
        notifications={notifications}
        loading={notificationsLoading}
        error={notificationError}
      />
    </>
  );
}

export default Header;
