const router = require('express').Router();
const {
  listClients,
  createClient,
  updateClient,
  deleteClient,
} = require('../controllers/clientes');
const { verifyToken, requireRole } = require('../middleware/auth');
const auditarEscriturasEmpleado = require('../middleware/auditarEscriturasEmpleado');

router.use(verifyToken, requireRole('EMPLEADO'));
router.use(auditarEscriturasEmpleado);
router.get('/', listClients);
router.post('/', createClient);
router.put('/:id', updateClient);
router.delete('/:id', deleteClient);

module.exports = router;
