
import { Bell, Search } from 'lucide-react';
import { useLocation } from 'react-router';

const pageTitles = {
  '/': 'Dashboard',
  '/projects': 'Proyectos',
  '/tasks': 'Tareas',
  '/settings': 'Configuración',
};

function Header() {
  const location = useLocation();
  const title = pageTitles[location.pathname] || 'DevTasks';

  return (
    <header className="header">
      <div className="header-title">
        <h1>{title}</h1>
        <p>Bienvenido de nuevo. Aquí tienes el resumen de tu actividad.</p>
      </div>

      <div className="header-actions">
        <button className="icon-button" aria-label="Buscar">
          <Search size={20} />
        </button>

        <button className="icon-button notification-button" aria-label="Notificaciones">
          <Bell size={20} />
          <span className="notification-dot"></span>
        </button>

        <div className="header-avatar">DR</div>
      </div>
    </header>
  );
}

export default Header;
