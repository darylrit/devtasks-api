
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  Settings,
  Code2,
} from 'lucide-react';

import { NavLink } from 'react-router';

function Sidebar() {
  const navigationItems = [
    {
      name: 'Dashboard',
      path: '/',
      icon: LayoutDashboard,
    },
    {
      name: 'Proyectos',
      path: '/projects',
      icon: FolderKanban,
    },
    {
      name: 'Tareas',
      path: '/tasks',
      icon: CheckSquare,
    },
    {
      name: 'Configuración',
      path: '/settings',
      icon: Settings,
    },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon">
          <Code2 size={23} />
        </div>

        <div className="brand-info">
          <h2>DevTasks</h2>
          <span>Project Management</span>
        </div>
      </div>

      <div className="sidebar-section">
        <span className="sidebar-label">MENÚ PRINCIPAL</span>

        <nav className="sidebar-navigation">
          {navigationItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? 'active' : ''}`
                }
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="sidebar-footer">
        <div className="user-avatar">DR</div>

        <div className="user-info">
          <strong>Administrador</strong>
          <span>Usuario local</span>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
