const router = require('express').Router();
const {
  getProductRankings,
  getSupplierComparison,
} = require('../controllers/graficos');
const { verifyToken, requireRole } = require('../middleware/auth');

router.use(verifyToken, requireRole('ADMINISTRADOR'));
router.get('/productos', getProductRankings);
router.get('/proveedores', getSupplierComparison);

module.exports = router;
