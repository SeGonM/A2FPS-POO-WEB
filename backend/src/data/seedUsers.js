require("dotenv").config();
const bcrypt = require("bcryptjs");
const { getPool, sql } = require("../db");
const Empleado = require("../models/Empleado");
const Administrador = require("../models/Administrador");

const users = [
  {
    user: new Empleado({
      nombre_usuario: "SneiderC",
      password_hash: "",
      estado: "ACTIVO",
    }),
    password: "sneider123",
  },
  {
    user: new Administrador({
      nombre_usuario: "Diana",
      password_hash: "",
      estado: "ACTIVO",
    }),
    password: "dianita123",
  },
  {
    user: new Administrador({
      nombre_usuario: "SeGonM",
      password_hash: "",
      estado: "Activo",
    }),
    password: "samuel123",
  },
];

async function seedUsers() {
  const pool = await getPool();

  for (const { user, password } of users) {
    const passwordHash = await bcrypt.hash(password, 10);
    await pool
      .request()
      .input("nombre_usuario", sql.NVarChar(50), user.nombre_usuario)
      .input("password_hash", sql.NVarChar(255), passwordHash)
      .input("rol", sql.VarChar(20), user.rol).query(`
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

  console.log("Usuarios de prueba creados o actualizados.");
}

seedUsers().catch((error) => {
  console.error("No se pudieron crear los usuarios de prueba:", error);
  process.exitCode = 1;
});
