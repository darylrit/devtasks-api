
import { Settings as SettingsIcon, User, Database, Info } from 'lucide-react';

function Settings() {
  return (
    <section className="content-page">
      <div className="page-heading">
        <div>
          <h2>Configuración</h2>
          <p>Información general de la aplicación.</p>
        </div>
      </div>

      <div className="settings-grid">
        <article className="dashboard-panel settings-card">
          <User size={23} />
          <h3>Usuario</h3>
          <p>Administrador</p>
          <span>Perfil local de demostración.</span>
        </article>

        <article className="dashboard-panel settings-card">
          <Database size={23} />
          <h3>Base de datos</h3>
          <p>MySQL</p>
          <span>La conexión se gestionará desde el backend.</span>
        </article>

        <article className="dashboard-panel settings-card">
          <SettingsIcon size={23} />
          <h3>Aplicación</h3>
          <p>DevTasks</p>
          <span>Panel de gestión de proyectos y tareas.</span>
        </article>

        <article className="dashboard-panel settings-card">
          <Info size={23} />
          <h3>Versión</h3>
          <p>1.0.0</p>
          <span>Versión inicial de la interfaz.</span>
        </article>
      </div>
    </section>
  );
}

export default Settings;
