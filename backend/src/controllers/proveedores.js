const Proveedor = require('../models/Proveedor');
const proveedorRepository = require('../repositories/proveedores');

function proveedorFromBody(body) {
  return new Proveedor({
    nombre: body.nombre,
    telefono: body.telefono,
    correo: body.correo,
  });
}

async function listProviders(req, res) {
  try {
    return res.json(await proveedorRepository.findAll());
  } catch (error) {
    console.error('Error al listar proveedores:', error);
    return res.status(500).json({ error: 'No se pudieron consultar los proveedores.' });
  }
}

async function createProvider(req, res) {
  const provider = proveedorFromBody(req.body);
  const validationError = provider.validar();
  if (validationError) return res.status(400).json({ error: validationError });

  try {
    return res.status(201).json(await proveedorRepository.create(provider));
  } catch (error) {
    console.error('Error al registrar proveedor:', error);
    return res.status(500).json({ error: 'No se pudo registrar el proveedor.' });
  }
}

async function updateProvider(req, res) {
  const provider = proveedorFromBody(req.body);
  const validationError = provider.validar();
  if (validationError) return res.status(400).json({ error: validationError });

  try {
    const updatedProvider = await proveedorRepository.update(req.params.id, provider);
    if (!updatedProvider) return res.status(404).json({ error: 'El proveedor no existe.' });
    return res.json(updatedProvider);
  } catch (error) {
    console.error('Error al actualizar proveedor:', error);
    return res.status(500).json({ error: 'No se pudo actualizar el proveedor.' });
  }
}

async function deleteProvider(req, res) {
  try {
    if (!await proveedorRepository.remove(req.params.id)) {
      return res.status(404).json({ error: 'El proveedor no existe.' });
    }
    return res.status(204).send();
  } catch (error) {
    if (error.number === 547) {
      return res.status(409).json({
        error: 'No se puede eliminar: el proveedor tiene suministros asociados.',
      });
    }
    console.error('Error al eliminar proveedor:', error);
    return res.status(500).json({ error: 'No se pudo eliminar el proveedor.' });
  }
}

module.exports = {
  listProviders,
  createProvider,
  updateProvider,
  deleteProvider,
};
