const router = require('express').Router();
const {
  listProducts,
  listAvailableProducts,
  listTrendingProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} = require('../controllers/productos');
const { verifyToken, requireRole } = require('../middleware/auth');
const { handleImageUpload } = require('../utils/imageUpload');
const auditarEscriturasEmpleado = require('../middleware/auditarEscriturasEmpleado');

router.get('/disponibles', listAvailableProducts);
router.get('/tendencias', listTrendingProducts);
router.get('/', verifyToken, requireRole('EMPLEADO', 'ADMINISTRADOR'), listProducts);
router.use(verifyToken, requireRole('EMPLEADO'));
router.use(auditarEscriturasEmpleado);
router.post('/', handleImageUpload, createProduct);
router.put('/:id', handleImageUpload, updateProduct);
router.delete('/:id', deleteProduct);

module.exports = router;
