const { getPool, sql } = require('../db');
const Historial = require('../models/Historial');

async function create(historial) {
  const validationError = historial.validar();
  if (validationError) throw new Error(validationError);

  const pool = await getPool();
  const result = await pool.request()
    .input('id_usuario', sql.Int, historial.id_usuario)
    .input('descripcion', sql.NVarChar(255), historial.descripcion.trim())
    .query(`
      INSERT INTO HISTORIAL (id_usuario, descripcion)
      OUTPUT INSERTED.id_historial, INSERTED.id_usuario,
        INSERTED.descripcion, INSERTED.fecha_hora
      VALUES (@id_usuario, @descripcion)
    `);

  return new Historial(result.recordset[0]);
}

async function findAll() {
  const pool = await getPool();
  const result = await pool.request().query(`
    SELECT h.id_historial, h.id_usuario, u.nombre_usuario,
      h.descripcion,
      CONVERT(VARCHAR(23), h.fecha_hora, 126) + '-05:00' AS fecha_hora
    FROM HISTORIAL h
    INNER JOIN USUARIO u ON u.id_usuario = h.id_usuario
    ORDER BY h.fecha_hora DESC, h.id_historial DESC
  `);

  return result.recordset.map((row) => new Historial(row));
}

module.exports = { create, findAll };
