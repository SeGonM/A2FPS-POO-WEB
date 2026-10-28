require('dotenv').config();
const bcrypt = require('bcryptjs');
const { getPool, sql } = require('../db');

const users = [
  { username: 'empleado_prueba', password: 'Empleado123', role: 'EMPLEADO' },
  { username: 'admin_prueba', password: 'Admin123', role: 'ADMINISTRADOR' },
];

async function seedUsers() {
  const pool = await getPool();

  for (const user of users) {
    const passwordHash = await bcrypt.hash(user.password, 10);
    await pool
      .request()
      .input('nombre_usuario', sql.NVarChar(50), user.username)
      .input('password_hash', sql.NVarChar(255), passwordHash)
      .input('rol', sql.VarChar(20), user.role)
      .query(`
        IF EXISTS (
          SELECT 1 FROM USUARIO WHERE nombre_usuario = @nombre_usuario
        )
        BEGIN
          UPDATE USUARIO
          SET password_hash = @password_hash, rol = @rol, estado = 'ACTIVO'
          WHERE nombre_usuario = @nombre_usuario;
        END
        ELSE
        BEGIN
          INSERT INTO USUARIO (nombre_usuario, password_hash, rol, estado)
          VALUES (@nombre_usuario, @password_hash, @rol, 'ACTIVO');
        END
      `);
  }

  console.log('Usuarios de prueba creados o actualizados.');
}

seedUsers()
  .catch((error) => {
    console.error('No se pudieron crear los usuarios de prueba:', error);
    process.exitCode = 1;
  });
