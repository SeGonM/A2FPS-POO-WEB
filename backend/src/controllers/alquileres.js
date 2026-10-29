const Alquiler = require('../models/Alquiler');
const alquilerRepository = require('../repositories/alquileres');
const { isInteger, isPositiveInteger } = require('../utils/validation');

function rentalFromBody(body, userId) {
  return new Alquiler({
    id_cliente: Number(body.id_cliente),
    id_producto: Number(body.id_producto),
    id_usuario: userId,
    fecha_inicio: body.fecha_inicio,
    fecha_devolucion_prevista: body.fecha_devolucion_prevista,
    precio_aplicado: 0,
  });
}

async function createRental(req, res) {
  const rental = rentalFromBody(req.body, req.user.id_usuario);
  const validationError = rental.validarFechas();
  if (!isInteger(rental.id_cliente) || !isInteger(rental.id_producto)) {
    return res.status(400).json({ error: 'El cliente y el producto son obligatorios.' });
  }
  if (validationError) return res.status(400).json({ error: validationError });

  try {
    return res.status(201).json(await alquilerRepository.createRental({
      id_cliente: rental.id_cliente,
      id_producto: rental.id_producto,
      id_usuario: rental.id_usuario,
      fecha_inicio: rental.fecha_inicio,
      fecha_devolucion_prevista: rental.fecha_devolucion_prevista,
    }));
  } catch (error) {
    if (error.message === 'El cliente no existe.' ||
        error.message === 'El producto no existe.') {
      return res.status(404).json({ error: error.message });
    }
    if (error.message.startsWith('No hay existencias')) {
      return res.status(409).json({ error: error.message });
    }
    console.error('Error al registrar alquiler:', error);
    return res.status(500).json({ error: 'No se pudo registrar el alquiler.' });
  }
}

async function listActiveRentals(req, res) {
  try {
    return res.json(await alquilerRepository.findActive());
  } catch (error) {
    console.error('Error al listar alquileres activos:', error);
    return res.status(500).json({ error: 'No se pudieron consultar los alquileres activos.' });
  }
}

async function createReturn(req, res) {
  const idAlquiler = Number(req.params.id);
  if (!isInteger(idAlquiler)) {
    return res.status(400).json({ error: 'El alquiler indicado no es válido.' });
  }
  const returnData = {
    id_alquiler: idAlquiler,
    id_usuario: req.user.id_usuario,
    fecha_real: req.body.fecha_real,
  };

  try {
    return res.status(201).json(await alquilerRepository.createReturn(returnData));
  } catch (error) {
    if (error.number === 2627 || error.number === 2601) {
      return res.status(409).json({ error: 'Este alquiler ya tiene una devolución registrada.' });
    }
    if (error.message === 'Este alquiler ya tiene una devolución registrada.') {
      return res.status(409).json({ error: error.message });
    }
    if (error.message === 'El alquiler no existe.') {
      return res.status(404).json({ error: error.message });
    }
    if (error.message === 'El alquiler ya está cerrado.') {
      return res.status(409).json({ error: error.message });
    }
    if (error.message === 'El producto del alquiler no existe.') {
      return res.status(404).json({ error: error.message });
    }
    if (error.message === 'El alquiler y el usuario son obligatorios.' ||
        error.message === 'La fecha real debe tener un formato válido.') {
      return res.status(400).json({ error: error.message });
    }
    console.error('Error al registrar devolución:', error);
    return res.status(500).json({ error: 'No se pudo registrar la devolución.' });
  }
}

module.exports = { createRental, listActiveRentals, createReturn };
