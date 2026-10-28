const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getPool } = require('../db');

async function login(req, res) {
  const { nombre_usuario: username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'El usuario y la contraseña son obligatorios.' });
  }

  if (!process.env.JWT_SECRET) {
    return res.status(500).json({ error: 'Falta configurar JWT_SECRET en el archivo .env.' });
  }

  try {
    const pool = await getPool();
    const result = await pool
      .request()
      .input('nombre_usuario', username)
      .query(`
        SELECT id_usuario, nombre_usuario, password_hash, rol, estado
        FROM USUARIO
        WHERE nombre_usuario = @nombre_usuario
      `);

    const user = result.recordset[0];
    if (!user || user.estado !== 'ACTIVO') {
      return res.status(401).json({ error: 'Usuario o contraseña incorrectos.' });
    }

    const passwordMatches = await bcrypt.compare(password, user.password_hash);
    if (!passwordMatches) {
      return res.status(401).json({ error: 'Usuario o contraseña incorrectos.' });
    }

    const payload = {
      id_usuario: user.id_usuario,
      rol: user.rol,
    };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' });

    return res.json({
      token,
      usuario: {
        id_usuario: user.id_usuario,
        nombre_usuario: user.nombre_usuario,
        rol: user.rol,
      },
    });
  } catch (error) {
    console.error('Error al iniciar sesión:', error);
    return res.status(500).json({ error: 'No se pudo iniciar sesión.' });
  }
}

function currentUser(req, res) {
  return res.json({ usuario: req.user });
}

module.exports = { login, currentUser };
