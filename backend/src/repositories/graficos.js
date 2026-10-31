const { getPool } = require('../db');

async function findProductRankings() {
  const pool = await getPool();
  const result = await pool.request().query(`
    SELECT p.id_producto, p.nombre, SUM(v.cantidad) AS cantidad
    FROM VENTA v
    INNER JOIN PRODUCTO p ON p.id_producto = v.id_producto
    GROUP BY p.id_producto, p.nombre
    ORDER BY SUM(v.cantidad) DESC, p.nombre ASC;

    SELECT p.id_producto, p.nombre, COUNT(*) AS cantidad
    FROM ALQUILER a
    INNER JOIN PRODUCTO p ON p.id_producto = a.id_producto
    GROUP BY p.id_producto, p.nombre
    ORDER BY COUNT(*) DESC, p.nombre ASC;
  `);

  return {
    productosVendidos: result.recordsets[0],
    productosAlquilados: result.recordsets[1],
  };
}

async function findSupplierComparison() {
  const pool = await getPool();
  const result = await pool.request().query(`
    SELECT pr.id_proveedor, pr.nombre,
      SUM(pp.cantidad_suministrada) AS cantidad_suministrada
    FROM PROVEEDOR_PRODUCTO pp
    INNER JOIN PROVEEDOR pr ON pr.id_proveedor = pp.id_proveedor
    GROUP BY pr.id_proveedor, pr.nombre
    ORDER BY SUM(pp.cantidad_suministrada) DESC, pr.nombre ASC;
  `);

  return result.recordset;
}

module.exports = { findProductRankings, findSupplierComparison };
