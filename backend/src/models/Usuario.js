class Usuario {
  constructor({ id_usuario, nombre_usuario, password_hash, rol, estado }) {
    if (new.target === Usuario) {
      throw new Error('Usuario es una clase abstracta y no puede instanciarse directamente.');
    }

    this.id_usuario = id_usuario;
    this.nombre_usuario = nombre_usuario;
    this.password_hash = password_hash;
    this.rol = rol;
    this.estado = estado;
  }

  estaActivo() {
    return this.estado === 'ACTIVO';
  }

  puedeGestionarCatalogo() {
    return this.rol === 'EMPLEADO' && this.estaActivo();
  }

  toJSON() {
    return {
      id_usuario: this.id_usuario,
      nombre_usuario: this.nombre_usuario,
      rol: this.rol,
      estado: this.estado,
    };
  }
}

module.exports = Usuario;
