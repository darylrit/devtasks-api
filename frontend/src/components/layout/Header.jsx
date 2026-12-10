
import { useState } from 'react';
import { Bell, Search } from 'lucide-react';
import { useLocation } from 'react-router';

import GlobalSearch from '../search/GlobalSearch';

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

  function openSearch() {
    setIsSearchOpen(true);
  }

  function closeSearch() {
    setIsSearchOpen(false);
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
            className="icon-button"
            aria-label="Buscar"
            onClick={openSearch}
          >
            <Search size={20} />
          </button>

          <button
            className="icon-button notification-button"
            aria-label="Notificaciones"
          >
            <Bell size={20} />
            <span className="notification-dot"></span>
          </button>

          <div className="header-avatar">DR</div>
        </div>
      </header>

      <GlobalSearch
        isOpen={isSearchOpen}
        onClose={closeSearch}
      />
    </>
  );
}

export default Header;
