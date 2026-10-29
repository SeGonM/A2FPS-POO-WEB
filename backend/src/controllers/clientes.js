const Cliente = require('../models/Cliente');
const clientRepository = require('../repositories/clientes');
const { getPool } = require('../db');

function clienteFromBody(body) {
  return new Cliente({
    nombre: body.nombre,
    documento: body.documento,
    telefono: body.telefono,
    correo: body.correo,
  });
}

async function listClients(req, res) {
  try {
    const pool = await getPool();
    return res.json(await clientRepository.findAll(pool));
  } catch (error) {
    console.error('Error al listar clientes:', error);
    return res.status(500).json({ error: 'No se pudieron consultar los clientes.' });
  }
}

async function createClient(req, res) {
  const client = clienteFromBody(req.body);
  const validationError = client.validar();
  if (validationError) return res.status(400).json({ error: validationError });

  try {
    return res.status(201).json(await clientRepository.create(client));
  } catch (error) {
    if (error.number === 2627 || error.number === 2601) {
      return res.status(409).json({ error: 'Ya existe un cliente con ese documento.' });
    }
    console.error('Error al registrar cliente:', error);
    return res.status(500).json({ error: 'No se pudo registrar el cliente.' });
  }
}

async function updateClient(req, res) {
  const client = clienteFromBody(req.body);
  const validationError = client.validar();
  if (validationError) return res.status(400).json({ error: validationError });

  try {
    const updatedClient = await clientRepository.update(req.params.id, client);
    if (!updatedClient) return res.status(404).json({ error: 'El cliente no existe.' });
    return res.json(updatedClient);
  } catch (error) {
    if (error.number === 2627 || error.number === 2601) {
      return res.status(409).json({ error: 'Ya existe un cliente con ese documento.' });
    }
    console.error('Error al actualizar cliente:', error);
    return res.status(500).json({ error: 'No se pudo actualizar el cliente.' });
  }
}

async function deleteClient(req, res) {
  try {
    if (!await clientRepository.remove(req.params.id)) {
      return res.status(404).json({ error: 'El cliente no existe.' });
    }
    return res.status(204).send();
  } catch (error) {
    if (error.number === 547) {
      return res.status(409).json({
        error: 'No se puede eliminar: el cliente tiene ventas u otros registros asociados.',
      });
    }
    console.error('Error al eliminar cliente:', error);
    return res.status(500).json({ error: 'No se pudo eliminar el cliente.' });
  }
}

module.exports = {
  listClients,
  createClient,
  updateClient,
  deleteClient,
};
