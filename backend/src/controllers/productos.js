const Videojuego = require('../models/Videojuego');
const Consola = require('../models/Consola');
const productRepository = require('../repositories/productos');
const { removeStoredImage } = require('../utils/imageUpload');

const PRODUCT_TYPES = ['VIDEOJUEGO', 'CONSOLA'];
const PRODUCT_STATES = ['DISPONIBLE', 'ALQUILADO', 'RESERVADO'];

function getAvailableFilters(query) {
  const filters = {};

  if (query.tipo !== undefined) {
    if (!PRODUCT_TYPES.includes(query.tipo)) {
      return { error: 'El tipo de producto no es válido.' };
    }
    filters.tipo_producto = query.tipo;
  }

  if (query.categoria !== undefined) {
    const categoryId = Number(query.categoria);
    if (!Number.isInteger(categoryId) || categoryId <= 0) {
      return { error: 'La categoría no es válida.' };
    }
    filters.id_categoria = categoryId;
  }

  if (query.busqueda !== undefined) {
    filters.busqueda = query.busqueda.trim();
  }

  return { filters };
}

function getTrendLimit(value) {
  if (value === undefined) return 6;

  const limit = Number(value);
  return Number.isInteger(limit) && limit > 0
    ? limit
    : null;
}

function productFromBody(body) {
  const ProductClass = body.tipo_producto === 'VIDEOJUEGO' ? Videojuego : Consola;
  const product = new ProductClass({
    id_categoria: Number(body.id_categoria),
    tipo_producto: body.tipo_producto,
    nombre: body.nombre,
    descripcion: body.descripcion,
    imagen_url: null,
    plataforma: body.plataforma,
    precio_venta: Number(body.precio_venta),
    precio_alquiler: Number(body.precio_alquiler),
    cantidad_disponible: Number(body.cantidad_disponible),
    estado: body.estado || 'DISPONIBLE',
  });
  return product;
}

function validateProduct(product, body) {
  if (!PRODUCT_TYPES.includes(body.tipo_producto)) return 'El tipo de producto no es válido.';
  if (!Number.isInteger(product.id_categoria) || product.id_categoria <= 0) {
    return 'La categoría no es válida.';
  }
  if (!product.nombre?.trim() || product.nombre.trim().length > 100) {
    return 'El nombre es obligatorio y no puede superar 100 caracteres.';
  }
  if (Number.isNaN(product.precio_venta) || Number.isNaN(product.precio_alquiler)) {
    return 'Los precios deben ser números.';
  }
  if (!PRODUCT_STATES.includes(product.estado)) return 'El estado del producto no es válido.';
  return product.validar();
}

async function listProducts(req, res) {
  try {
    return res.json(await productRepository.findAll());
  } catch (error) {
    console.error('Error al listar productos:', error);
    return res.status(500).json({ error: 'No se pudieron consultar los productos.' });
  }
}

async function listAvailableProducts(req, res) {
  const { filters, error } = getAvailableFilters(req.query);
  if (error) return res.status(400).json({ error });

  try {
    return res.json(await productRepository.findAvailable(filters));
  } catch (error) {
    console.error('Error al listar productos disponibles:', error);
    return res.status(500).json({ error: 'No se pudieron consultar los productos disponibles.' });
  }
}

async function listTrendingProducts(req, res) {
  const limit = getTrendLimit(req.query.limite);
  if (limit === null) {
    return res.status(400).json({ error: 'El límite debe ser un entero positivo.' });
  }

  try {
    return res.json(await productRepository.findTrends(limit));
  } catch (error) {
    console.error('Error al listar tendencias de productos:', error);
    return res.status(500).json({ error: 'No se pudieron consultar las tendencias de productos.' });
  }
}

async function createProduct(req, res) {
  const product = productFromBody(req.body);
  product.imagen_url = req.file ? `resources/${req.file.filename}` : null;
  const validationError = validateProduct(product, req.body);
  if (validationError) {
    if (req.file) removeStoredImage(product.imagen_url);
    return res.status(400).json({ error: validationError });
  }

  try {
    return res.status(201).json(await productRepository.create(product));
  } catch (error) {
    if (req.file) removeStoredImage(product.imagen_url);
    if (error.number === 547) return res.status(400).json({ error: 'La categoría indicada no existe.' });
    console.error('Error al crear producto:', error);
    return res.status(500).json({ error: 'No se pudo crear el producto.' });
  }
}

async function updateProduct(req, res) {
  const product = productFromBody(req.body);
  const newImageUrl = req.file ? `resources/${req.file.filename}` : null;
  let updateCompleted = false;
  const validationError = validateProduct(product, req.body);
  if (validationError) {
    if (newImageUrl) removeStoredImage(newImageUrl);
    return res.status(400).json({ error: validationError });
  }

  try {
    const existingProduct = await productRepository.findById(req.params.id);
    if (!existingProduct) {
      if (newImageUrl) removeStoredImage(newImageUrl);
      return res.status(404).json({ error: 'El producto no existe.' });
    }

    product.imagen_url = newImageUrl || existingProduct.imagen_url;
    const updated = await productRepository.update(req.params.id, product);
    updateCompleted = true;
    if (newImageUrl && existingProduct.imagen_url) {
      removeStoredImage(existingProduct.imagen_url);
    }
    return res.json(updated);
  } catch (error) {
    if (newImageUrl && !updateCompleted) removeStoredImage(newImageUrl);
    if (error.number === 547) return res.status(400).json({ error: 'La categoría indicada no existe.' });
    console.error('Error al actualizar producto:', error);
    return res.status(500).json({ error: 'No se pudo actualizar el producto.' });
  }
}

async function deleteProduct(req, res) {
  try {
    const product = await productRepository.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'El producto no existe.' });
    }
    if (await productRepository.hasHistory(req.params.id)) {
      return res.status(409).json({ error: 'No se puede eliminar un producto con historial.' });
    }
    if (!await productRepository.remove(req.params.id)) {
      return res.status(404).json({ error: 'El producto no existe.' });
    }
    if (product.imagen_url) removeStoredImage(product.imagen_url);
    return res.status(204).send();
  } catch (error) {
    console.error('Error al eliminar producto:', error);
    return res.status(500).json({ error: 'No se pudo eliminar el producto.' });
  }
}

module.exports = {
  listProducts,
  listAvailableProducts,
  listTrendingProducts,
  createProduct,
  updateProduct,
  deleteProduct,
};
