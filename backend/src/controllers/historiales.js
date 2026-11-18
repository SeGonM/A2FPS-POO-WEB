const historialRepository = require('../repositories/historiales');

async function listHistory(req, res) {
  try {
    return res.json(await historialRepository.findAll());
  } catch (error) {
    console.error('Error al listar el historial:', error);
    return res.status(500).json({ error: 'No se pudo consultar el historial.' });
  }
}

module.exports = { listHistory };
