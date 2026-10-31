const { getPool, sql } = require('../db');
const Proveedor = require('../models/Proveedor');

async function findAll() {
  const pool = await getPool();
  const result = await pool.request().query(`
    SELECT id_proveedor, nombre, telefono, correo
    FROM PROVEEDOR
    ORDER BY nombre
  `);
  return result.recordset.map((row) => new Proveedor(row));
}

async function findById(id, connection = null) {
  const activeConnection = connection || await getPool();
  const result = await activeConnection.request()
    .input('id_proveedor', sql.Int, id)
    .query(`
      SELECT id_proveedor, nombre, telefono, correo
      FROM PROVEEDOR
      WHERE id_proveedor = @id_proveedor
    `);
  return result.recordset[0] ? new Proveedor(result.recordset[0]) : null;
}

async function create(proveedor) {
  const pool = await getPool();
  const result = await pool.request()
    .input('nombre', sql.NVarChar(100), proveedor.nombre.trim())
    .input('telefono', sql.NVarChar(20), proveedor.telefono?.trim() || null)
    .input('correo', sql.NVarChar(100), proveedor.correo?.trim() || null)
    .query(`
      INSERT INTO PROVEEDOR (nombre, telefono, correo)
      OUTPUT INSERTED.id_proveedor, INSERTED.nombre, INSERTED.telefono,
        INSERTED.correo
      VALUES (@nombre, @telefono, @correo)
    `);
  return new Proveedor(result.recordset[0]);
}

async function update(id, proveedor) {
  const pool = await getPool();
  const result = await pool.request()
    .input('id_proveedor', sql.Int, id)
    .input('nombre', sql.NVarChar(100), proveedor.nombre.trim())
    .input('telefono', sql.NVarChar(20), proveedor.telefono?.trim() || null)
    .input('correo', sql.NVarChar(100), proveedor.correo?.trim() || null)
    .query(`
      UPDATE PROVEEDOR
      SET nombre = @nombre, telefono = @telefono, correo = @correo
      WHERE id_proveedor = @id_proveedor
    `);
  return result.rowsAffected[0] ? findById(id, pool) : null;
}

async function remove(id) {
  const pool = await getPool();
  const result = await pool.request()
    .input('id_proveedor', sql.Int, id)
    .query('DELETE FROM PROVEEDOR WHERE id_proveedor = @id_proveedor');
  return Boolean(result.rowsAffected[0]);
}

module.exports = { findAll, findById, create, update, remove };
