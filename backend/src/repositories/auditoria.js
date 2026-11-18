const { getPool, sql } = require('../db');

const RESOURCE_QUERIES = {
  '/productos': `
    SELECT nombre FROM PRODUCTO WHERE id_producto = @id
  `,
  '/categorias': `
    SELECT nombre FROM CATEGORIA WHERE id_categoria = @id
  `,
  '/clientes': `
    SELECT nombre FROM CLIENTE WHERE id_cliente = @id
  `,
  '/alquileres': `
    SELECT p.nombre
    FROM ALQUILER a
    INNER JOIN PRODUCTO p ON p.id_producto = a.id_producto
    WHERE a.id_alquiler = @id
  `,
  '/multas': `
    SELECT p.nombre
    FROM MULTA m
    INNER JOIN ALQUILER a ON a.id_alquiler = m.id_alquiler
    INNER JOIN PRODUCTO p ON p.id_producto = a.id_producto
    WHERE m.id_multa = @id
  `,
};

const PRODUCT_NAME_BY_RENTAL_QUERY = `
  SELECT p.nombre
  FROM ALQUILER a
  INNER JOIN PRODUCTO p ON p.id_producto = a.id_producto
  WHERE a.id_alquiler = @id
`;

async function findNameById(resourcePath, id) {
  const query = RESOURCE_QUERIES[resourcePath];
  if (!query || !Number.isInteger(Number(id))) return null;

  const pool = await getPool();
  const result = await pool.request()
    .input('id', sql.Int, Number(id))
    .query(query);
  return result.recordset[0]?.nombre || null;
}

async function findProductName(id) {
  return findNameById('/productos', id);
}

async function findProductNameByRental(id) {
  if (!Number.isInteger(Number(id))) return null;

  const pool = await getPool();
  const result = await pool.request()
    .input('id', sql.Int, Number(id))
    .query(PRODUCT_NAME_BY_RENTAL_QUERY);
  return result.recordset[0]?.nombre || null;
}

module.exports = { findNameById, findProductName, findProductNameByRental };
