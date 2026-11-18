const router = require('express').Router();
const { createFine, listFines, markFineAsPaid } = require('../controllers/multas');
const { verifyToken, requireRole } = require('../middleware/auth');
const auditarEscriturasEmpleado = require('../middleware/auditarEscriturasEmpleado');

router.use(verifyToken, requireRole('EMPLEADO'));
router.use(auditarEscriturasEmpleado);
router.get('/', listFines);
router.post('/', createFine);
router.patch('/:id/pagar', markFineAsPaid);

module.exports = router;
