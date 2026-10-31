class Proveedor {
  constructor({ id_proveedor, nombre, telefono = null, correo = null }) {
    this.id_proveedor = id_proveedor;
    this.nombre = nombre;
    this.telefono = telefono;
    this.correo = correo;
  }

  validar() {
    if (!this.nombre?.trim()) {
      return 'El nombre del proveedor es obligatorio.';
    }
    if (this.nombre.trim().length > 100 ||
        this.telefono?.trim().length > 20 ||
        this.correo?.trim().length > 100) {
      return 'Los datos del proveedor superan la longitud permitida.';
    }
    if (this.correo?.trim() &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.correo.trim())) {
      return 'El correo del proveedor no tiene un formato válido.';
    }
    return null;
  }
}

module.exports = Proveedor;
