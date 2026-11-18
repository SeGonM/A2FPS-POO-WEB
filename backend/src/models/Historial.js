class Historial {
  constructor({
    id_historial,
    id_usuario,
    nombre_usuario = null,
    descripcion,
    fecha_hora = new Date(),
  }) {
    this.id_historial = id_historial;
    this.id_usuario = id_usuario;
    this.nombre_usuario = nombre_usuario;
    this.descripcion = descripcion;
    this.fecha_hora = fecha_hora;
  }

  validar() {
    if (!this.id_usuario || !this.descripcion?.trim()) {
      return 'El usuario y la descripción son obligatorios.';
    }
    if (this.descripcion.trim().length > 255) {
      return 'La descripción no puede superar 255 caracteres.';
    }
    return null;
  }
}

module.exports = Historial;
