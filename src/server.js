
import 'dotenv/config';

import app from './app.js';

const PORT = Number(process.env.PORT) || 3000;

const server = app.listen(PORT, '127.0.0.1', () => {
  console.log(
    `DevTasks API running at http://127.0.0.1:${PORT}`
  );
});

// Cierre ordenado del servidor.
function shutdown() {
  console.log('\nShutting down server...');

  server.close(() => {
    console.log('Server closed successfully.');
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
