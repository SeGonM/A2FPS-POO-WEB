const { sql, getPool } = require('../db');
const Venta = require('../models/Venta');
const productRepository = require('./productos');
const clientRepository = require('./clientes');

async function createCounterSale({ id_cliente, id_producto, cantidad, id_usuario }) {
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
    if (!product.hayStock(cantidad)) {
      throw new Error(`No hay existencias suficientes para "${product.nombre}".`);
    }

    const sale = new Venta({
      id_cliente: client.id_cliente,
      id_producto: product.id_producto,
      id_usuario,
      cantidad,
      precio_unitario: product.precio_venta,
      fecha_venta: new Date(),
    });
    const validationError = sale.validar();
    if (validationError) throw new Error(validationError);

    const updateResult = await transaction.request()
      .input('id_producto', sql.Int, product.id_producto)
      .input('cantidad', sql.Int, sale.cantidad)
      .query(`
        UPDATE PRODUCTO
        SET cantidad_disponible = cantidad_disponible - @cantidad
        WHERE id_producto = @id_producto
          AND cantidad_disponible >= @cantidad
      `);

    if (!updateResult.rowsAffected[0]) {
      throw new Error(`No hay existencias suficientes para "${product.nombre}".`);
    }

    const saleResult = await transaction.request()
      .input('id_cliente', sql.Int, sale.id_cliente)
      .input('id_producto', sql.Int, sale.id_producto)
      .input('id_usuario', sql.Int, sale.id_usuario)
      .input('cantidad', sql.Int, sale.cantidad)
      .input('precio_unitario', sql.Decimal(10, 2), sale.precio_unitario)
      .input('total', sql.Decimal(10, 2), sale.total)
      .input('fecha_venta', sql.DateTime, sale.fecha_venta)
      .query(`
        INSERT INTO VENTA (
          id_cliente, id_producto, id_usuario, cantidad,
          precio_unitario, total, fecha_venta
        )
        OUTPUT INSERTED.id_venta, INSERTED.id_cliente, INSERTED.id_producto,
          INSERTED.id_usuario, INSERTED.cantidad, INSERTED.precio_unitario,
          INSERTED.total, INSERTED.fecha_venta
        VALUES (
          @id_cliente, @id_producto, @id_usuario, @cantidad,
          @precio_unitario, @total, @fecha_venta
        )
      `);

    await transaction.commit();
    return {
      venta: new Venta(saleResult.recordset[0]),
      cliente: client,
      detalles: [{
        nombre_producto: product.nombre,
        cantidad: sale.cantidad,
        precio_unitario: sale.precio_unitario,
        total: sale.total,
      }],
    };
  } catch (error) {
    if (transactionStarted) {
      await transaction.rollback();
    }
    throw error;
  }
}

async function createSelfServiceSale({ cliente, lineas }) {
  const pool = await getPool();
  const transaction = new sql.Transaction(pool);
  let transactionStarted = false;

  try {
    await transaction.begin();
    transactionStarted = true;
    const savedClient = await clientRepository.findOrCreate(cliente, transaction);
    const sales = [];
    const detalles = [];

    for (const linea of lineas) {
      const product = await productRepository.findById(linea.id_producto, transaction);
      if (!product) {
        throw new Error(`El producto ${linea.id_producto} no existe.`);
      }

      const quantity = Number(linea.cantidad);
      if (!product.hayStock(quantity)) {
        throw new Error(`No hay existencias suficientes para "${product.nombre}".`);
      }

      const sale = new Venta({
        id_cliente: savedClient.id_cliente,
        id_producto: product.id_producto,
        id_usuario: null,
        cantidad: quantity,
        precio_unitario: product.precio_venta,
        fecha_venta: new Date(),
      });
      const validationError = sale.validar();
      if (validationError) throw new Error(validationError);

      const updateResult = await transaction.request()
        .input('id_producto', sql.Int, product.id_producto)
        .input('cantidad', sql.Int, quantity)
        .query(`
          UPDATE PRODUCTO
          SET cantidad_disponible = cantidad_disponible - @cantidad
          WHERE id_producto = @id_producto
            AND cantidad_disponible >= @cantidad
        `);

      if (!updateResult.rowsAffected[0]) {
        throw new Error(`No hay existencias suficientes para "${product.nombre}".`);
      }

      const saleResult = await transaction.request()
        .input('id_cliente', sql.Int, sale.id_cliente)
        .input('id_producto', sql.Int, sale.id_producto)
        .input('cantidad', sql.Int, sale.cantidad)
        .input('precio_unitario', sql.Decimal(10, 2), sale.precio_unitario)
        .input('total', sql.Decimal(10, 2), sale.total)
        .input('fecha_venta', sql.DateTime, sale.fecha_venta)
        .query(`
          INSERT INTO VENTA (
            id_cliente, id_producto, id_usuario, cantidad,
            precio_unitario, total, fecha_venta
          )
          OUTPUT INSERTED.id_venta, INSERTED.id_cliente, INSERTED.id_producto,
            INSERTED.id_usuario, INSERTED.cantidad, INSERTED.precio_unitario,
            INSERTED.total, INSERTED.fecha_venta
          VALUES (
            @id_cliente, @id_producto, NULL, @cantidad,
            @precio_unitario, @total, @fecha_venta
          )
        `);

      sales.push(new Venta(saleResult.recordset[0]));
      detalles.push({
        nombre_producto: product.nombre,
        cantidad: sale.cantidad,
        precio_unitario: sale.precio_unitario,
        total: sale.total,
      });
    }

    await transaction.commit();
    return { cliente: savedClient, ventas: sales, detalles };
  } catch (error) {
    if (transactionStarted) {
      await transaction.rollback();
    }
    throw error;
  }
}

module.exports = { createCounterSale, createSelfServiceSale };
