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
router.use(verifyToken, requireRole('EMPLEADO'));
router.get('/', listProducts);
router.post('/', createProduct);
router.put('/:id', updateProduct);
router.delete('/:id', deleteProduct);

module.exports = router;
