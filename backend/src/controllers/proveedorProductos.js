const ProveedorProducto = require('../models/ProveedorProducto');
const suministroRepository = require('../repositories/proveedorProductos');

async function createSupply(req, res) {
  const supply = new ProveedorProducto({
    id_proveedor: req.body.id_proveedor,
    id_producto: req.body.id_producto,
    cantidad_suministrada: req.body.cantidad_suministrada,
    fecha_suministro: req.body.fecha_suministro,
  });
  const validationError = supply.validar();
  if (validationError) return res.status(400).json({ error: validationError });

  try {
    return res.status(201).json(await suministroRepository.create(supply));
  } catch (error) {
    if (error.message === 'El proveedor no existe.' ||
        error.message === 'El producto no existe.') {
      return res.status(404).json({ error: error.message });
    }
    console.error('Error al registrar suministro:', error);
    return res.status(500).json({ error: 'No se pudo registrar el suministro.' });
  }
}

module.exports = { createSupply };
