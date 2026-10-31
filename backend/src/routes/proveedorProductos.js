const router = require('express').Router();
const { createSupply } = require('../controllers/proveedorProductos');
const { verifyToken, requireRole } = require('../middleware/auth');

router.use(verifyToken, requireRole('ADMINISTRADOR'));
router.post('/', createSupply);

module.exports = router;
