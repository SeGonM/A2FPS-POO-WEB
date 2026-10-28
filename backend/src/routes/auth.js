const router = require('express').Router();
const { login, currentUser } = require('../controllers/auth');
const { verifyToken } = require('../middleware/auth');

router.post('/login', login);
router.get('/me', verifyToken, currentUser);

module.exports = router;
