const router = require('express').Router();
const {
  createCounterSale,
  createSelfServiceSale,
} = require('../controllers/ventas');
const { verifyToken, requireRole } = require('../middleware/auth');

router.post('/autoservicio', createSelfServiceSale);
router.post('/mostrador', verifyToken, requireRole('EMPLEADO'), createCounterSale);

module.exports = router;
