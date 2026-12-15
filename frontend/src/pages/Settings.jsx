import { useEffect, useState } from 'react';
import {
  Settings as SettingsIcon,
  User,
  Database,
  Info,
  Activity,
  Sun,
  Moon,
} from 'lucide-react';
import { apiRequest } from '../services/api';

const THEME_STORAGE_KEY = 'devtasks:theme';

function getInitialTheme() {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

function Settings() {
  const [theme, setTheme] = useState(getInitialTheme);
  const [healthStatus, setHealthStatus] = useState('idle');
  const [healthMessage, setHealthMessage] = useState('');

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignorar errores de almacenamiento si el navegador restringe localStorage.
    }
  }, [theme]);

  async function handleCheckHealth() {
    try {
      setHealthStatus('loading');
      setHealthMessage('');

      const data = await apiRequest('/health');
      const statusText =
        data?.status || data?.message || 'API disponible';

      setHealthStatus('ok');
      setHealthMessage(String(statusText));
    } catch (error) {
      setHealthStatus('error');
      setHealthMessage(
        error.message || 'No se pudo consultar /api/health.'
      );
    }
  }

  return (
    <section className="content-page">
      <div className="page-heading">
        <div>
          <h2>Configuración</h2>
          <p>Preferencias de interfaz, información general y estado de conexión con la API.</p>
        </div>
      </div>

      <div className="settings-grid">
        <article className="dashboard-panel settings-card">
          <User size={23} />
          <h3>Usuario</h3>
          <p>Administrador</p>
          <span>Perfil local de demostración (sin autenticación).</span>
        </article>

        <article className="dashboard-panel settings-card">
          <Database size={23} />
          <h3>API y base de datos</h3>
          <p>REST API (/api) + MySQL</p>
          <span>
            Documentación interactiva disponible en /api-docs.
          </span>

          <div style={{ marginTop: '12px' }}>
            <button
              type="button"
              className="secondary-button"
              onClick={handleCheckHealth}
              disabled={healthStatus === 'loading'}
            >
              <Activity size={15} />
              {healthStatus === 'loading'
                ? 'Comprobando...'
                : 'Comprobar /api/health'}
            </button>
          </div>

          {healthStatus === 'ok' && (
            <p
              style={{ marginTop: '10px', color: 'var(--green)' }}
              role="status"
            >
              Estado: {healthMessage}
            </p>
          )}

          {healthStatus === 'error' && (
            <p
              style={{ marginTop: '10px', color: '#f17883' }}
              role="alert"
            >
              Error: {healthMessage}
            </p>
          )}
        </article>

        <article className="dashboard-panel settings-card">
          <SettingsIcon size={23} />
          <h3>Aplicación y tema</h3>
          <p>
            DevTasks · Tema {theme === 'light' ? 'claro' : 'oscuro'}
          </p>
          <span>
            Gestión de proyectos y tareas · Zona horaria: America/Montevideo.
          </span>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '8px',
              marginTop: '12px',
            }}
          >
            <button
              type="button"
              className={theme === 'dark' ? 'primary-button' : 'secondary-button'}
              onClick={() => setTheme('dark')}
            >
              <Moon size={15} />
              Oscuro
            </button>

            <button
              type="button"
              className={theme === 'light' ? 'primary-button' : 'secondary-button'}
              onClick={() => setTheme('light')}
            >
              <Sun size={15} />
              Claro
            </button>
          </div>
        </article>

        <article className="dashboard-panel settings-card">
          <Info size={23} />
          <h3>Versión</h3>
          <p>1.0.0</p>
          <span>Interfaz React + Vite conectada al backend Express.</span>
        </article>
      </div>
    </section>
  );
}

export default Settings;
