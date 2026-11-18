const router = require('express').Router();
const {
  createCounterSale,
  createSelfServiceSale,
} = require('../controllers/ventas');
const { verifyToken, requireRole } = require('../middleware/auth');
const auditarEscriturasEmpleado = require('../middleware/auditarEscriturasEmpleado');

router.post('/autoservicio', createSelfServiceSale);
router.post(
  '/mostrador',
  verifyToken,
  requireRole('EMPLEADO'),
  auditarEscriturasEmpleado,
  createCounterSale,
);

module.exports = router;
