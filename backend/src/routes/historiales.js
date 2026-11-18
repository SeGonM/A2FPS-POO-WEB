const router = require('express').Router();
const { listHistory } = require('../controllers/historiales');
const { verifyToken, requireRole } = require('../middleware/auth');

router.get('/', verifyToken, requireRole('ADMINISTRADOR'), listHistory);

module.exports = router;
