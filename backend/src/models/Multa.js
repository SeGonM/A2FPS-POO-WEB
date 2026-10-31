class Multa {
  constructor({
    id_multa,
    id_alquiler,
    dias_retraso,
    valor,
    motivo,
    estado = 'PENDIENTE',
    cliente,
    producto,
  }) {
    this.id_multa = id_multa;
    this.id_alquiler = id_alquiler;
    this.dias_retraso = Number(dias_retraso);
    this.valor = valor === undefined ? undefined : Number(valor);
    this.motivo = motivo;
    this.estado = estado;
    this.cliente = cliente;
    this.producto = producto;
  }

  calcularValor(precioAlquiler) {
    const valorCalculado = Number(precioAlquiler) * 0.10 * this.dias_retraso;
    return Math.round((valorCalculado + Number.EPSILON) * 100) / 100;
  }

  validar() {
    if (!Number.isInteger(this.id_alquiler)) {
      return 'El alquiler es obligatorio.';
    }
    if (!Number.isInteger(this.dias_retraso) || this.dias_retraso <= 0) {
      return 'No se puede registrar una multa para una devolución sin retraso.';
    }
    if (this.motivo !== undefined && this.motivo !== null &&
        typeof this.motivo !== 'string') {
      return 'El motivo de la multa no es válido.';
    }
    if (!['PENDIENTE', 'PAGADA'].includes(this.estado)) {
      return 'El estado de la multa debe ser PENDIENTE o PAGADA.';
    }
    return null;
  }
}

module.exports = Multa;
