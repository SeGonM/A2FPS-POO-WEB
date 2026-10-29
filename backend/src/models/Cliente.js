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
    if (this.nombre.trim().length > 100 || this.documento.trim().length > 30 ||
        this.telefono.trim().length > 20 || this.correo.trim().length > 100) {
      return 'Los datos del cliente superan la longitud permitida.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.correo.trim())) {
      return 'El correo del cliente no tiene un formato válido.';
    }
    return null;
  }
}

module.exports = Cliente;
