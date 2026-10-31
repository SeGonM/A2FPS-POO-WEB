const { getPool, sql } = require('../db');
const Multa = require('../models/Multa');

function toFine(row) {
  return new Multa({
    id_multa: row.id_multa,
    id_alquiler: row.id_alquiler,
    dias_retraso: row.dias_retraso,
    valor: row.valor,
    motivo: row.motivo,
    estado: row.estado,
    cliente: row.cliente_nombre ? {
      id_cliente: row.id_cliente,
      nombre: row.cliente_nombre,
    } : undefined,
    producto: row.producto_nombre ? {
      id_producto: row.id_producto,
      nombre: row.producto_nombre,
    } : undefined,
  });
}

const fineSelect = `
  SELECT m.id_multa, m.id_alquiler, m.dias_retraso, m.valor, m.motivo, m.estado,
    a.id_cliente, c.nombre AS cliente_nombre,
    a.id_producto, p.nombre AS producto_nombre
  FROM MULTA m
  INNER JOIN ALQUILER a ON a.id_alquiler = m.id_alquiler
  INNER JOIN CLIENTE c ON c.id_cliente = a.id_cliente
  INNER JOIN PRODUCTO p ON p.id_producto = a.id_producto
`;

async function createFine({ id_alquiler, motivo, estado }) {
  const pool = await getPool();
  const rentalResult = await pool.request()
    .input('id_alquiler', sql.Int, id_alquiler)
    .query(`
      SELECT a.id_alquiler, d.dias_retraso, p.precio_alquiler
      FROM ALQUILER a
      INNER JOIN DEVOLUCION d ON d.id_alquiler = a.id_alquiler
      INNER JOIN PRODUCTO p ON p.id_producto = a.id_producto
      WHERE a.id_alquiler = @id_alquiler
    `);
  const rental = rentalResult.recordset[0];
  if (!rental) {
    throw new Error('El alquiler no tiene una devolución registrada.');
  }

  const fine = new Multa({
    id_alquiler,
    dias_retraso: rental.dias_retraso,
    motivo,
    estado,
  });
  const validationError = fine.validar();
  if (validationError) throw new Error(validationError);
  fine.valor = fine.calcularValor(rental.precio_alquiler);

  const duplicateResult = await pool.request()
    .input('id_alquiler', sql.Int, id_alquiler)
    .query('SELECT TOP 1 id_multa FROM MULTA WHERE id_alquiler = @id_alquiler');
  if (duplicateResult.recordset.length) {
    throw new Error('Este alquiler ya tiene una multa registrada.');
  }

  const result = await pool.request()
    .input('id_alquiler', sql.Int, fine.id_alquiler)
    .input('dias_retraso', sql.Int, fine.dias_retraso)
    .input('valor', sql.Decimal(10, 2), fine.valor)
    .input('motivo', sql.NVarChar(255), fine.motivo?.trim() || null)
    .input('estado', sql.VarChar(20), fine.estado.trim())
    .query(`
      INSERT INTO MULTA (id_alquiler, dias_retraso, valor, motivo, estado)
      OUTPUT INSERTED.id_multa, INSERTED.id_alquiler, INSERTED.dias_retraso,
        INSERTED.valor, INSERTED.motivo, INSERTED.estado
      VALUES (@id_alquiler, @dias_retraso, @valor, @motivo, @estado)
    `);

  return toFine(result.recordset[0]);
}

async function findAll() {
  const pool = await getPool();
  const result = await pool.request().query(`
    ${fineSelect}
    ORDER BY m.id_multa DESC
  `);
  return result.recordset.map(toFine);
}

async function markAsPaid(id_multa) {
  const pool = await getPool();
  const result = await pool.request()
    .input('id_multa', sql.Int, id_multa)
    .query(`
      UPDATE MULTA
      SET estado = 'PAGADA'
      OUTPUT INSERTED.id_multa, INSERTED.id_alquiler, INSERTED.dias_retraso,
        INSERTED.valor, INSERTED.motivo, INSERTED.estado
      WHERE id_multa = @id_multa
    `);

  if (!result.recordset.length) {
    throw new Error('La multa no existe.');
  }

  return toFine(result.recordset[0]);
}

module.exports = { createFine, findAll, markAsPaid };
