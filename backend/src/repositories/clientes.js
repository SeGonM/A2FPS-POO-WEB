const { getPool, sql } = require('../db');
const Cliente = require('../models/Cliente');

async function findAll(connection = null) {
  const activeConnection = connection || await getPool();
  const result = await activeConnection.request().query(`
    SELECT id_cliente, nombre, documento, telefono, correo
    FROM CLIENTE
    ORDER BY nombre
  `);
  return result.recordset.map((row) => new Cliente(row));
}

async function findByDocument(documento, connection) {
  const result = await connection.request()
    .input('documento', sql.NVarChar(30), documento)
    .query(`
      SELECT id_cliente, nombre, documento, telefono, correo
      FROM CLIENTE
      WHERE documento = @documento
    `);
  return result.recordset[0] ? new Cliente(result.recordset[0]) : null;
}

async function findOrCreate(clientData, connection) {
  const existingClient = await findByDocument(clientData.documento, connection);
  if (existingClient) return existingClient;

  return insertClient(clientData, connection);
}

async function insertClient(clientData, connection) {
  const result = await connection.request()
    .input('nombre', sql.NVarChar(100), clientData.nombre.trim())
    .input('documento', sql.NVarChar(30), clientData.documento.trim())
    .input('telefono', sql.NVarChar(20), clientData.telefono.trim())
    .input('correo', sql.NVarChar(100), clientData.correo.trim())
    .query(`
      INSERT INTO CLIENTE (nombre, documento, telefono, correo)
      OUTPUT INSERTED.id_cliente, INSERTED.nombre, INSERTED.documento,
        INSERTED.telefono, INSERTED.correo
      VALUES (@nombre, @documento, @telefono, @correo)
    `);
  return new Cliente(result.recordset[0]);
}

async function create(cliente) {
  const pool = await getPool();
  return insertClient(cliente, pool);
}

async function update(id, cliente) {
  const pool = await getPool();
  const result = await pool.request()
    .input('id_cliente', sql.Int, id)
    .input('nombre', sql.NVarChar(100), cliente.nombre.trim())
    .input('documento', sql.NVarChar(30), cliente.documento.trim())
    .input('telefono', sql.NVarChar(20), cliente.telefono.trim())
    .input('correo', sql.NVarChar(100), cliente.correo.trim())
    .query(`
      UPDATE CLIENTE
      SET nombre = @nombre, documento = @documento,
        telefono = @telefono, correo = @correo
      WHERE id_cliente = @id_cliente
    `);
  return result.rowsAffected[0] ? findById(id, pool) : null;
}

async function findById(id, connection) {
  const result = await connection.request()
    .input('id_cliente', sql.Int, id)
    .query(`
      SELECT id_cliente, nombre, documento, telefono, correo
      FROM CLIENTE
      WHERE id_cliente = @id_cliente
    `);
  return result.recordset[0] ? new Cliente(result.recordset[0]) : null;
}

async function remove(id) {
  const pool = await getPool();
  const result = await pool.request()
    .input('id_cliente', sql.Int, id)
    .query('DELETE FROM CLIENTE WHERE id_cliente = @id_cliente');
  return Boolean(result.rowsAffected[0]);
}

module.exports = {
  findAll,
  findByDocument,
  findOrCreate,
  create,
  update,
  findById,
  remove,
};
