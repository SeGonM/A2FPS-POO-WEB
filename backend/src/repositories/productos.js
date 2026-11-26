const { getPool, sql } = require("../db");
const Videojuego = require("../models/Videojuego");
const Consola = require("../models/Consola");

function toProducto(row) {
  const ProductClass =
    row.tipo_producto === "VIDEOJUEGO" ? Videojuego : Consola;
  return new ProductClass(row);
}

const selectProducts = `
  SELECT p.id_producto, p.id_categoria, c.nombre AS categoria,
    p.tipo_producto, p.nombre, p.descripcion, p.imagen_url, p.plataforma,
    p.precio_venta, p.precio_alquiler, p.cantidad_disponible, p.estado
  FROM PRODUCTO p
  INNER JOIN CATEGORIA c ON c.id_categoria = p.id_categoria
`;

async function findAll() {
  const pool = await getPool();
  const result = await pool
    .request()
    .query(`${selectProducts} ORDER BY p.nombre`);
  return result.recordset.map(toProducto);
}

async function findAvailable(filters = {}) {
  const pool = await getPool();
  const request = pool.request();
  const conditions = ["p.cantidad_disponible > 0"];

  if (filters.tipo_producto) {
    conditions.push("p.tipo_producto = @tipo_producto");
    request.input("tipo_producto", sql.VarChar(20), filters.tipo_producto);
  }
  if (filters.id_categoria !== undefined) {
    conditions.push("p.id_categoria = @id_categoria");
    request.input("id_categoria", sql.Int, filters.id_categoria);
  }
  if (filters.busqueda) {
    conditions.push("p.nombre LIKE @busqueda");
    request.input("busqueda", sql.NVarChar(100), `%${filters.busqueda}%`);
  }

  const result = await request.query(`
    ${selectProducts}
    WHERE ${conditions.join(" AND ")}
    ORDER BY p.nombre
  `);
  return result.recordset.map(toProducto);
}

async function findTrends(limit = 6) {
  const pool = await getPool();
  const result = await pool
    .request()
    .input("limite", sql.Int, limit)
    .query(`
      SELECT TOP (@limite)
        p.nombre,
        p.descripcion,
        p.imagen_url AS imagen,
        p.precio_venta AS precio,
        SUM(v.cantidad) AS cantidad_vendida
      FROM VENTA v
      INNER JOIN PRODUCTO p ON p.id_producto = v.id_producto
      GROUP BY p.nombre, p.descripcion, p.imagen_url, p.precio_venta
      ORDER BY SUM(v.cantidad) DESC, p.nombre ASC
    `);
  return result.recordset;
}

async function findById(id, pool = null) {
  const activePool = pool || (await getPool());
  const result = await activePool
    .request()
    .input("id_producto", sql.Int, id)
    .query(`${selectProducts} WHERE p.id_producto = @id_producto`);
  return result.recordset[0] ? toProducto(result.recordset[0]) : null;
}

function addInputs(request, producto) {
  return request
    .input("id_categoria", sql.Int, Number(producto.id_categoria))
    .input("tipo_producto", sql.VarChar(20), producto.tipo_producto)
    .input("nombre", sql.NVarChar(100), producto.nombre.trim())
    .input(
      "descripcion",
      sql.NVarChar(500),
      producto.descripcion?.trim() || null,
    )
    .input("imagen_url", sql.NVarChar(255), producto.imagen_url || null)
    .input("plataforma", sql.NVarChar(50), producto.plataforma?.trim() || null)
    .input("precio_venta", sql.Decimal(10, 2), Number(producto.precio_venta))
    .input(
      "precio_alquiler",
      sql.Decimal(10, 2),
      Number(producto.precio_alquiler),
    )
    .input("cantidad_disponible", sql.Int, Number(producto.cantidad_disponible))
    .input("estado", sql.VarChar(20), producto.estado || "DISPONIBLE");
}

async function create(producto) {
  const pool = await getPool();
  const result = await addInputs(pool.request(), producto).query(`
    INSERT INTO PRODUCTO (
      id_categoria, tipo_producto, nombre, descripcion, imagen_url, plataforma,
      precio_venta, precio_alquiler, cantidad_disponible, estado
    )
    OUTPUT INSERTED.id_producto
    VALUES (
      @id_categoria, @tipo_producto, @nombre, @descripcion, @imagen_url, @plataforma,
      @precio_venta, @precio_alquiler, @cantidad_disponible, @estado
    )
  `);
  return findById(result.recordset[0].id_producto, pool);
}

async function update(id, producto) {
  const pool = await getPool();
  const result = await addInputs(pool.request(), producto).input(
    "id_producto",
    sql.Int,
    id,
  ).query(`
      UPDATE PRODUCTO
      SET id_categoria = @id_categoria, tipo_producto = @tipo_producto,
        nombre = @nombre, descripcion = @descripcion, imagen_url = @imagen_url,
        plataforma = @plataforma, precio_venta = @precio_venta,
        precio_alquiler = @precio_alquiler, cantidad_disponible = @cantidad_disponible,
        estado = @estado
      WHERE id_producto = @id_producto
    `);
  return result.rowsAffected[0] ? findById(id, pool) : null;
}

async function hasHistory(id) {
  const pool = await getPool();
  const result = await pool.request().input("id_producto", sql.Int, id).query(`
      SELECT TOP 1 id_producto FROM (
        SELECT id_producto FROM ALQUILER WHERE id_producto = @id_producto
        UNION ALL SELECT id_producto FROM VENTA WHERE id_producto = @id_producto
        UNION ALL SELECT id_producto FROM PROVEEDOR_PRODUCTO WHERE id_producto = @id_producto
      ) AS historial
    `);
  return result.recordset.length > 0;
}

async function remove(id) {
  const pool = await getPool();
  const result = await pool
    .request()
    .input("id_producto", sql.Int, id)
    .query("DELETE FROM PRODUCTO WHERE id_producto = @id_producto");
  return Boolean(result.rowsAffected[0]);
}

module.exports = {
  findAll,
  findAvailable,
  findTrends,
  findById,
  create,
  update,
  hasHistory,
  remove,
};
