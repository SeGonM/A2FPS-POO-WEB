const { getPool, sql } = require('../db');
const ProveedorProducto = require('../models/ProveedorProducto');
const proveedorRepository = require('./proveedores');
const productoRepository = require('./productos');

async function create(suministro) {
  const pool = await getPool();
  const transaction = new sql.Transaction(pool);
  let transactionStarted = false;

  try {
    await transaction.begin();
    transactionStarted = true;

    const proveedor = await proveedorRepository.findById(
      suministro.id_proveedor,
      transaction,
    );
    if (!proveedor) throw new Error('El proveedor no existe.');

    const producto = await productoRepository.findById(
      suministro.id_producto,
      transaction,
    );
    if (!producto) throw new Error('El producto no existe.');

    const updateResult = await transaction.request()
      .input('id_producto', sql.Int, suministro.id_producto)
      .input('cantidad', sql.Int, suministro.cantidad_suministrada)
      .query(`
        UPDATE PRODUCTO
        SET cantidad_disponible = cantidad_disponible + @cantidad
        WHERE id_producto = @id_producto
      `);

    if (!updateResult.rowsAffected[0]) {
      throw new Error('No se pudo actualizar el stock del producto.');
    }

    const result = await transaction.request()
      .input('id_proveedor', sql.Int, suministro.id_proveedor)
      .input('id_producto', sql.Int, suministro.id_producto)
      .input('cantidad_suministrada', sql.Int, suministro.cantidad_suministrada)
      .input('fecha_suministro', sql.Date, suministro.fecha_suministro)
      .query(`
        INSERT INTO PROVEEDOR_PRODUCTO (
          id_proveedor, id_producto, cantidad_suministrada, fecha_suministro
        )
        OUTPUT INSERTED.id_proveedor_producto, INSERTED.id_proveedor,
          INSERTED.id_producto, INSERTED.cantidad_suministrada,
          INSERTED.fecha_suministro
        VALUES (
          @id_proveedor, @id_producto, @cantidad_suministrada,
          @fecha_suministro
        )
      `);

    await transaction.commit();
    return new ProveedorProducto(result.recordset[0]);
  } catch (error) {
    if (transactionStarted) await transaction.rollback();
    throw error;
  }
}

module.exports = { create };
