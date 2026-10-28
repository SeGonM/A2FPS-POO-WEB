const Categoria = require('../models/Categoria');
const categoryRepository = require('../repositories/categorias');

function categoryFromBody(body) {
  return new Categoria({
    nombre: body.nombre,
    descripcion: body.descripcion,
  });
}

async function listCategories(req, res) {
  try {
    return res.json(await categoryRepository.findAll());
  } catch (error) {
    console.error('Error al listar categorías:', error);
    return res.status(500).json({ error: 'No se pudieron consultar las categorías.' });
  }
}

async function createCategory(req, res) {
  const category = categoryFromBody(req.body);
  const validationError = category.validar();
  if (validationError) return res.status(400).json({ error: validationError });

  try {
    return res.status(201).json(await categoryRepository.create(category));
  } catch (error) {
    if (error.number === 2627 || error.number === 2601) {
      return res.status(409).json({ error: 'Ya existe una categoría con ese nombre.' });
    }
    console.error('Error al crear categoría:', error);
    return res.status(500).json({ error: 'No se pudo crear la categoría.' });
  }
}

async function updateCategory(req, res) {
  const category = categoryFromBody(req.body);
  const validationError = category.validar();
  if (validationError) return res.status(400).json({ error: validationError });

  try {
    const updated = await categoryRepository.update(req.params.id, category);
    if (!updated) return res.status(404).json({ error: 'La categoría no existe.' });
    return res.json(updated);
  } catch (error) {
    if (error.number === 2627 || error.number === 2601) {
      return res.status(409).json({ error: 'Ya existe una categoría con ese nombre.' });
    }
    console.error('Error al actualizar categoría:', error);
    return res.status(500).json({ error: 'No se pudo actualizar la categoría.' });
  }
}

async function deleteCategory(req, res) {
  try {
    if (!await categoryRepository.remove(req.params.id)) {
      return res.status(404).json({ error: 'La categoría no existe.' });
    }
    return res.status(204).send();
  } catch (error) {
    if (error.number === 547) {
      return res.status(409).json({ error: 'No se puede eliminar una categoría que tiene productos.' });
    }
    console.error('Error al eliminar categoría:', error);
    return res.status(500).json({ error: 'No se pudo eliminar la categoría.' });
  }
}

module.exports = {
  listCategories,
  createCategory,
  updateCategory,
  deleteCategory,
};
