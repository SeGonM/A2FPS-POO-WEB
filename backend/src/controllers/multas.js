const Multa = require('../models/Multa');
const multaRepository = require('../repositories/multas');
const { isInteger } = require('../utils/validation');

async function createFine(req, res) {
  const idAlquiler = Number(req.body.id_alquiler);
  const fine = new Multa({
    id_alquiler: idAlquiler,
    dias_retraso: 1,
    motivo: req.body.motivo,
    estado: 'PENDIENTE',
  });
  if (!isInteger(idAlquiler)) {
    return res.status(400).json({ error: 'El alquiler indicado no es válido.' });
  }
  const validationError = fine.validar();
  if (validationError) {
    return res.status(400).json({ error: validationError });
  }

  try {
    return res.status(201).json(await multaRepository.createFine({
      id_alquiler: idAlquiler,
      motivo: req.body.motivo,
      estado: 'PENDIENTE',
    }));
  } catch (error) {
    if (error.number === 2627 || error.number === 2601 ||
        error.message === 'Este alquiler ya tiene una multa registrada.') {
      return res.status(409).json({ error: 'Este alquiler ya tiene una multa registrada.' });
    }
    if (error.message === 'El alquiler no tiene una devolución registrada.') {
      return res.status(404).json({ error: error.message });
    }
    if (error.message === 'No se puede registrar una multa para una devolución sin retraso.') {
      return res.status(409).json({ error: error.message });
    }
    console.error('Error al registrar multa:', error);
    return res.status(500).json({ error: 'No se pudo registrar la multa.' });
  }
}

async function markFineAsPaid(req, res) {
  const idMulta = Number(req.params.id);
  if (!isInteger(idMulta)) {
    return res.status(400).json({ error: 'La multa indicada no es válida.' });
  }

  try {
    return res.json(await multaRepository.markAsPaid(idMulta));
  } catch (error) {
    if (error.message === 'La multa no existe.') {
      return res.status(404).json({ error: error.message });
    }
    console.error('Error al marcar multa como pagada:', error);
    return res.status(500).json({ error: 'No se pudo marcar la multa como pagada.' });
  }
}

async function listFines(req, res) {
  try {
    return res.json(await multaRepository.findAll());
  } catch (error) {
    console.error('Error al listar multas:', error);
    return res.status(500).json({ error: 'No se pudieron consultar las multas.' });
  }
}

module.exports = { createFine, listFines, markFineAsPaid };
