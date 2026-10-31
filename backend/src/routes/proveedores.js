const router = require('express').Router();
const {
  listProviders,
  createProvider,
  updateProvider,
  deleteProvider,
} = require('../controllers/proveedores');
const { verifyToken, requireRole } = require('../middleware/auth');

router.use(verifyToken, requireRole('ADMINISTRADOR'));
router.get('/', listProviders);
router.post('/', createProvider);
router.put('/:id', updateProvider);
router.delete('/:id', deleteProvider);

module.exports = router;
