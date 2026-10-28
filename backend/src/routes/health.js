const router = require('express').Router();
const { probarConexion } = require('../db');

router.get('/', async (req, res) => {
  try {
    await probarConexion();
    res.json({ ok: true, db: 'conectada' });
  } catch (err) {
    res.status(500).json({ ok: false, db: err.message });
  }
});

module.exports = router;
