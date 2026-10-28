const { getPool, sql } = require('../db');
const Categoria = require('../models/Categoria');

function toCategoria(row) {
  return new Categoria(row);
}

async function findAll() {
  const pool = await getPool();
  const result = await pool.request().query(`
    SELECT id_categoria, nombre, descripcion
    FROM CATEGORIA
    ORDER BY nombre
  `);
  return result.recordset.map(toCategoria);
}

async function create(categoria) {
  const pool = await getPool();
  const result = await pool.request()
    .input('nombre', sql.NVarChar(50), categoria.nombre.trim())
    .input('descripcion', sql.NVarChar(255), categoria.descripcion?.trim() || null)
    .query(`
      INSERT INTO CATEGORIA (nombre, descripcion)
      OUTPUT INSERTED.id_categoria, INSERTED.nombre, INSERTED.descripcion
      VALUES (@nombre, @descripcion)
    `);
  return toCategoria(result.recordset[0]);
}

async function update(id, categoria) {
  const pool = await getPool();
  const result = await pool.request()
    .input('id_categoria', sql.Int, id)
    .input('nombre', sql.NVarChar(50), categoria.nombre.trim())
    .input('descripcion', sql.NVarChar(255), categoria.descripcion?.trim() || null)
    .query(`
      UPDATE CATEGORIA
      SET nombre = @nombre, descripcion = @descripcion
      OUTPUT INSERTED.id_categoria, INSERTED.nombre, INSERTED.descripcion
      WHERE id_categoria = @id_categoria
    `);
  return result.recordset[0] ? toCategoria(result.recordset[0]) : null;
}

async function remove(id) {
  const pool = await getPool();
  const result = await pool.request()
    .input('id_categoria', sql.Int, id)
    .query('DELETE FROM CATEGORIA WHERE id_categoria = @id_categoria');
  return Boolean(result.rowsAffected[0]);
}

module.exports = { findAll, create, update, remove };
