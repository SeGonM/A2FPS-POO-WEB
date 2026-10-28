const { getPool } = require('../db');
const Empleado = require('../models/Empleado');
const Administrador = require('../models/Administrador');

function toUsuario(row) {
  if (row.rol === 'EMPLEADO') return new Empleado(row);
  if (row.rol === 'ADMINISTRADOR') return new Administrador(row);
  throw new Error(`Rol de usuario no soportado: ${row.rol}`);
}

async function findByUsername(nombreUsuario) {
  const pool = await getPool();
  const result = await pool.request()
    .input('nombre_usuario', nombreUsuario)
    .query(`
      SELECT id_usuario, nombre_usuario, password_hash, rol, estado
      FROM USUARIO
      WHERE nombre_usuario = @nombre_usuario
    `);
  return result.recordset[0] ? toUsuario(result.recordset[0]) : null;
}

module.exports = { findByUsername, toUsuario };
