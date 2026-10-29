const { sql } = require('../db');
const Cliente = require('../models/Cliente');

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

module.exports = { findByDocument, findOrCreate };
