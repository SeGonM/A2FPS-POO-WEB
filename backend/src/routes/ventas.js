const router = require('express').Router();
const { createSelfServiceSale } = require('../controllers/ventas');

router.post('/autoservicio', createSelfServiceSale);

module.exports = router;
