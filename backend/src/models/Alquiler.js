class Alquiler {
  constructor({
    id_alquiler,
    id_cliente,
    id_producto,
    id_usuario,
    fecha_inicio,
    fecha_devolucion_prevista,
    estado = 'ACTIVO',
    precio_aplicado,
    cliente,
    producto,
  }) {
    this.id_alquiler = id_alquiler;
    this.id_cliente = id_cliente;
    this.id_producto = id_producto;
    this.id_usuario = id_usuario;
    this.fecha_inicio = fecha_inicio;
    this.fecha_devolucion_prevista = fecha_devolucion_prevista;
    this.estado = estado;
    this.precio_aplicado = Number(precio_aplicado);
    this.cliente = cliente;
    this.producto = producto;
  }

  validarFechas() {
    if (!this.esFechaValida(this.fecha_inicio) ||
        !this.esFechaValida(this.fecha_devolucion_prevista)) {
      return 'Las fechas del alquiler deben tener un formato válido.';
    }
    if (this.fecha_devolucion_prevista < this.fecha_inicio) {
      return 'La fecha de devolución prevista no puede ser anterior a la fecha de inicio.';
    }
    return null;
  }

  esFechaValida(fecha) {
    if (typeof fecha !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return false;
    const date = new Date(`${fecha}T00:00:00Z`);
    return !Number.isNaN(date.getTime()) &&
      date.toISOString().slice(0, 10) === fecha;
  }

  validar() {
    if (!['ACTIVO', 'DEVUELTO'].includes(this.estado)) {
      return 'El estado del alquiler debe ser ACTIVO o DEVUELTO.';
    }
    if (!this.id_cliente || !this.id_producto || !this.id_usuario) {
      return 'El cliente, el producto y el usuario son obligatorios.';
    }
    if (!Number.isFinite(this.precio_aplicado) || this.precio_aplicado < 0) {
      return 'El precio de alquiler no es válido.';
    }
    return this.validarFechas();
  }
}

module.exports = Alquiler;
