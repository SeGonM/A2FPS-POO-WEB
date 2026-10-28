require('dotenv').config();
const sql = require('mssql');

const config = {
  server: process.env.DB_SERVER,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  options: { trustServerCertificate: true }, // certificado local autofirmado
};

let pool;

async function getPool() {
  if (!pool) pool = await new sql.ConnectionPool(config).connect();
  return pool;
}

async function probarConexion() {
  const p = await getPool();
  await p.request().query('SELECT 1 AS ok');
}

module.exports = { sql, getPool, probarConexion };
