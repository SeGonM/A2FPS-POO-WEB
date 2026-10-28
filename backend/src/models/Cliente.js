class Cliente {
  constructor({ id_cliente, nombre, documento, telefono, correo }) {
    this.id_cliente = id_cliente;
    this.nombre = nombre;
    this.documento = documento;
    this.telefono = telefono;
    this.correo = correo;
  }

  validar() {
    if (!this.nombre?.trim() || !this.documento?.trim() ||
        !this.telefono?.trim() || !this.correo?.trim()) {
      return 'Nombre, documento, teléfono y correo son obligatorios.';
    }
    return null;
  }
}

module.exports = Cliente;
