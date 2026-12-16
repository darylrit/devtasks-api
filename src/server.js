import 'dotenv/config';

import app from './app.js';

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '127.0.0.1';

const server = app.listen(PORT, HOST, () => {
  console.log(
    `DevTasks API running at http://${HOST}:${PORT}`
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
