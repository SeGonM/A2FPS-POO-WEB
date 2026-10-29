const router = require('express').Router();
const { createFine, listFines } = require('../controllers/multas');
const { verifyToken, requireRole } = require('../middleware/auth');

router.use(verifyToken, requireRole('EMPLEADO'));
router.get('/', listFines);
router.post('/', createFine);

module.exports = router;
