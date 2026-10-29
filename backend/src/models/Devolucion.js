class Devolucion {
  constructor({
    id_devolucion,
    id_alquiler,
    id_usuario,
    fecha_real,
    dias_retraso,
  }) {
    this.id_devolucion = id_devolucion;
    this.id_alquiler = id_alquiler;
    this.id_usuario = id_usuario;
    this.fecha_real = fecha_real;
    this.dias_retraso = Number(dias_retraso);
  }

  calcularDiasRetraso(fechaDevolucionPrevista) {
    const fechaReal = this.convertirFecha(this.fecha_real);
    const fechaPrevista = this.convertirFecha(fechaDevolucionPrevista);
    const diferencia = Math.floor((fechaReal - fechaPrevista) / (1000 * 60 * 60 * 24));
    return Math.max(0, diferencia);
  }

  convertirFecha(fecha) {
    return fecha instanceof Date
      ? fecha
      : new Date(`${fecha}T00:00:00Z`);
  }

  validar() {
    if (!this.id_alquiler || !this.id_usuario) {
      return 'El alquiler y el usuario son obligatorios.';
    }
    if (typeof this.fecha_real !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(this.fecha_real)) {
      return 'La fecha real debe tener un formato válido.';
    }
    return null;
  }
}

module.exports = Devolucion;
