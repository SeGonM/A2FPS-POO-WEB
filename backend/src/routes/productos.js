const router = require('express').Router();
const {
  listProducts,
  listAvailableProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} = require('../controllers/productos');
const { verifyToken, requireRole } = require('../middleware/auth');

router.get('/disponibles', listAvailableProducts);
router.get('/', verifyToken, requireRole('EMPLEADO', 'ADMINISTRADOR'), listProducts);
router.use(verifyToken, requireRole('EMPLEADO'));
router.post('/', createProduct);
router.put('/:id', updateProduct);
router.delete('/:id', deleteProduct);

module.exports = router;
