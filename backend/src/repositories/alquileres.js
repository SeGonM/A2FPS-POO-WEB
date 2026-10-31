const { getPool, sql } = require('../db');
const Alquiler = require('../models/Alquiler');
const Devolucion = require('../models/Devolucion');
const clientRepository = require('./clientes');
const productRepository = require('./productos');

function toRental(row) {
  return new Alquiler({
    id_alquiler: row.id_alquiler,
    id_cliente: row.id_cliente,
    id_producto: row.id_producto,
    id_usuario: row.id_usuario,
    fecha_inicio: row.fecha_inicio,
    fecha_devolucion_prevista: row.fecha_devolucion_prevista,
    estado: row.estado,
    precio_aplicado: row.precio_aplicado,
    cliente: row.cliente_nombre ? {
      id_cliente: row.id_cliente,
      nombre: row.cliente_nombre,
      documento: row.cliente_documento,
    } : undefined,
    producto: row.producto_nombre ? {
      id_producto: row.id_producto,
      nombre: row.producto_nombre,
    } : undefined,
  });
}

async function createRental({ id_cliente, id_producto, id_usuario, fecha_inicio, fecha_devolucion_prevista }) {
  const pool = await getPool();
  const transaction = new sql.Transaction(pool);
  let transactionStarted = false;

  try {
    await transaction.begin();
    transactionStarted = true;
    const client = await clientRepository.findById(id_cliente, transaction);
    if (!client) throw new Error('El cliente no existe.');

    const product = await productRepository.findById(id_producto, transaction);
    if (!product) throw new Error('El producto no existe.');
    if (!product.hayStock(1)) throw new Error(`No hay existencias disponibles para "${product.nombre}".`);

    const rental = new Alquiler({
      id_cliente,
      id_producto,
      id_usuario,
      fecha_inicio,
      fecha_devolucion_prevista,
      precio_aplicado: product.precio_alquiler,
    });
    const validationError = rental.validar();
    if (validationError) throw new Error(validationError);

    const stockResult = await transaction.request()
      .input('id_producto', sql.Int, id_producto)
      .query(`
        UPDATE PRODUCTO
        SET cantidad_disponible = cantidad_disponible - 1
        WHERE id_producto = @id_producto AND cantidad_disponible > 0
      `);
    if (!stockResult.rowsAffected[0]) {
      throw new Error(`No hay existencias disponibles para "${product.nombre}".`);
    }

    const result = await transaction.request()
      .input('id_cliente', sql.Int, id_cliente)
      .input('id_producto', sql.Int, id_producto)
      .input('id_usuario', sql.Int, id_usuario)
      .input('fecha_inicio', sql.Date, fecha_inicio)
      .input('fecha_devolucion_prevista', sql.Date, fecha_devolucion_prevista)
      .input('estado', sql.VarChar(20), rental.estado)
      .input('precio_aplicado', sql.Decimal(10, 2), rental.precio_aplicado)
      .query(`
        INSERT INTO ALQUILER (
          id_cliente, id_producto, id_usuario, fecha_inicio,
          fecha_devolucion_prevista, estado, precio_aplicado
        )
        OUTPUT INSERTED.id_alquiler, INSERTED.id_cliente, INSERTED.id_producto,
          INSERTED.id_usuario, INSERTED.fecha_inicio,
          INSERTED.fecha_devolucion_prevista, INSERTED.estado,
          INSERTED.precio_aplicado
        VALUES (
          @id_cliente, @id_producto, @id_usuario, @fecha_inicio,
          @fecha_devolucion_prevista, @estado, @precio_aplicado
        )
      `);

    await transaction.commit();
    return new Alquiler({ ...result.recordset[0], cliente: client, producto: product });
  } catch (error) {
    if (transactionStarted) {
      try {
        await transaction.rollback();
      } catch (rollbackError) {
        if (rollbackError.code !== 'ENOTBEGUN') throw rollbackError;
      }
    }
    throw error;
  }
}

async function findActive() {
  const pool = await getPool();
  const result = await pool.request().query(`
    SELECT a.id_alquiler, a.id_cliente, a.id_producto, a.id_usuario,
      a.fecha_inicio, a.fecha_devolucion_prevista, a.estado, a.precio_aplicado,
      c.nombre AS cliente_nombre, c.documento AS cliente_documento,
      p.nombre AS producto_nombre
    FROM ALQUILER a
    INNER JOIN CLIENTE c ON c.id_cliente = a.id_cliente
    INNER JOIN PRODUCTO p ON p.id_producto = a.id_producto
    WHERE a.estado = 'ACTIVO'
      AND NOT EXISTS (
        SELECT 1 FROM DEVOLUCION d WHERE d.id_alquiler = a.id_alquiler
      )
    ORDER BY a.fecha_devolucion_prevista, a.id_alquiler
  `);
  return result.recordset.map(toRental);
}

async function createReturn({ id_alquiler, id_usuario, fecha_real }) {
  const pool = await getPool();
  const transaction = new sql.Transaction(pool);
  let transactionStarted = false;

  try {
    await transaction.begin();
    transactionStarted = true;
    const rentalResult = await transaction.request()
      .input('id_alquiler', sql.Int, id_alquiler)
      .query(`
        SELECT a.id_alquiler, a.id_producto, a.fecha_devolucion_prevista, a.estado,
          CASE WHEN d.id_devolucion IS NULL THEN 0 ELSE 1 END AS tiene_devolucion
        FROM ALQUILER a
        LEFT JOIN DEVOLUCION d ON d.id_alquiler = a.id_alquiler
        WHERE a.id_alquiler = @id_alquiler
      `);
    const rental = rentalResult.recordset[0];
    if (!rental) throw new Error('El alquiler no existe.');
    if (rental.tiene_devolucion) {
      throw new Error('Este alquiler ya tiene una devolución registrada.');
    }
    if (rental.estado !== 'ACTIVO') throw new Error('El alquiler ya está cerrado.');

    const rentalReturn = new Devolucion({
      id_alquiler,
      id_usuario,
      fecha_real,
      dias_retraso: 0,
    });
    const validationError = rentalReturn.validar();
    if (validationError) throw new Error(validationError);
    rentalReturn.dias_retraso = rentalReturn.calcularDiasRetraso(rental.fecha_devolucion_prevista);

    const stockResult = await transaction.request()
      .input('id_producto', sql.Int, rental.id_producto)
      .query(`
        UPDATE PRODUCTO
        SET cantidad_disponible = cantidad_disponible + 1
        WHERE id_producto = @id_producto
      `);
    if (!stockResult.rowsAffected[0]) throw new Error('El producto del alquiler no existe.');

    const returnResult = await transaction.request()
      .input('id_alquiler', sql.Int, id_alquiler)
      .input('id_usuario', sql.Int, id_usuario)
      .input('fecha_real', sql.Date, fecha_real)
      .input('dias_retraso', sql.Int, rentalReturn.dias_retraso)
      .query(`
        INSERT INTO DEVOLUCION (id_alquiler, id_usuario, fecha_real, dias_retraso)
        OUTPUT INSERTED.id_devolucion, INSERTED.id_alquiler, INSERTED.id_usuario,
          INSERTED.dias_retraso
        VALUES (@id_alquiler, @id_usuario, @fecha_real, @dias_retraso)
      `);

    await transaction.request()
      .input('id_alquiler', sql.Int, id_alquiler)
      .query(`UPDATE ALQUILER SET estado = 'DEVUELTO' WHERE id_alquiler = @id_alquiler`);

    await transaction.commit();
    return new Devolucion({
      ...returnResult.recordset[0],
      fecha_real,
    });
  } catch (error) {
    if (transactionStarted) {
      try {
        await transaction.rollback();
      } catch (rollbackError) {
        if (rollbackError.code !== 'ENOTBEGUN') throw rollbackError;
      }
    }
    throw error;
  }
}

module.exports = { createRental, findActive, createReturn };
