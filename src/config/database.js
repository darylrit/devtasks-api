
import { createPool } from 'mysql2/promise';
import { readFileSync } from 'node:fs';

const serverPublicKey = readFileSync(
  new URL('./mysql-public-key.pem', import.meta.url),
  'utf8'
);

const pool = createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,

  // Clave pública RSA confiable de nuestro servidor MySQL.
  serverPublicKey,

  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

export default pool;
