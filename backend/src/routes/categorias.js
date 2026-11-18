const router = require('express').Router();
const {
  listCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} = require('../controllers/categorias');
const { verifyToken, requireRole } = require('../middleware/auth');
const auditarEscriturasEmpleado = require('../middleware/auditarEscriturasEmpleado');

router.use(verifyToken, requireRole('EMPLEADO'));
router.use(auditarEscriturasEmpleado);
router.get('/', listCategories);
router.post('/', createCategory);
router.put('/:id', updateCategory);
router.delete('/:id', deleteCategory);

module.exports = router;
