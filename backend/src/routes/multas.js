const router = require('express').Router();
const { createFine, listFines, markFineAsPaid } = require('../controllers/multas');
const { verifyToken, requireRole } = require('../middleware/auth');

router.use(verifyToken, requireRole('EMPLEADO'));
router.get('/', listFines);
router.post('/', createFine);
router.patch('/:id/pagar', markFineAsPaid);

module.exports = router;
