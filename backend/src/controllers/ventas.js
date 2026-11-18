const Cliente = require('../models/Cliente');
const ventaRepository = require('../repositories/ventas');
const { sendPurchaseConfirmation } = require('../services/correoConfirmacion');
const { isPositiveInteger, isNonEmptyArray } = require('../utils/validation');

function validateCounterSaleBody(body) {
  if (!isPositiveInteger(body.id_cliente) ||
      !isPositiveInteger(body.id_producto) ||
      !isPositiveInteger(body.cantidad)) {
    return 'El cliente, el producto y la cantidad entera mayor que cero son obligatorios.';
  }

  return null;
}

function validateRequestBody(body) {
  const cliente = body.cliente;
  const lineas = body.lineas;

  if (!cliente || !isNonEmptyArray(lineas)) {
    return 'Los datos del cliente y al menos una línea son obligatorios.';
  }

  const clientValidationError = new Cliente(cliente).validar();
  if (clientValidationError) return clientValidationError;

  for (const linea of lineas) {
    if (!isPositiveInteger(linea.id_producto) || !isPositiveInteger(linea.cantidad)) {
      return 'Cada línea debe tener un producto y una cantidad entera mayor que cero.';
    }
  }

  return null;
}

async function createCounterSale(req, res) {
  const validationError = validateCounterSaleBody(req.body);
  if (validationError) return res.status(400).json({ error: validationError });

  try {
    const result = await ventaRepository.createCounterSale({
      id_cliente: Number(req.body.id_cliente),
      id_producto: Number(req.body.id_producto),
      cantidad: Number(req.body.cantidad),
      id_usuario: req.user.id_usuario,
    });
    await sendPurchaseConfirmation({
      cliente: result.cliente,
      detalles: result.detalles,
    });
    return res.status(201).json(result.venta);
  } catch (error) {
    if (error.message === 'El cliente no existe.' ||
        error.message === 'El producto no existe.') {
      return res.status(404).json({ error: error.message });
    }
    if (error.message.startsWith('No hay existencias')) {
      return res.status(409).json({ error: error.message });
    }
    console.error('Error al registrar venta de mostrador:', error);
    return res.status(500).json({ error: 'No se pudo registrar la venta de mostrador.' });
  }
}

async function createSelfServiceSale(req, res) {
  const validationError = validateRequestBody(req.body);
  if (validationError) return res.status(400).json({ error: validationError });

  try {
    const result = await ventaRepository.createSelfServiceSale({
      cliente: req.body.cliente,
      lineas: req.body.lineas.map((linea) => ({
        id_producto: Number(linea.id_producto),
        cantidad: Number(linea.cantidad),
      })),
    });
    await sendPurchaseConfirmation({
      cliente: result.cliente,
      detalles: result.detalles,
    });
    return res.status(201).json({
      cliente: result.cliente,
      ventas: result.ventas,
    });
  } catch (error) {
    if (error.number === 2627 || error.number === 2601) {
      return res.status(409).json({ error: 'El documento del cliente ya existe.' });
    }
    if (error.message.startsWith('El producto') ||
        error.message.startsWith('No hay existencias')) {
      return res.status(409).json({ error: error.message });
    }
    console.error('Error al registrar compra de autoservicio:', error);
    return res.status(500).json({ error: 'No se pudo registrar la compra.' });
  }
}

module.exports = { createCounterSale, createSelfServiceSale };
