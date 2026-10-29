class Venta {
  constructor({
    id_venta,
    id_cliente,
    id_producto,
    id_usuario = null,
    cantidad,
    precio_unitario,
    total,
    fecha_venta = new Date(),
  }) {
    this.id_venta = id_venta;
    this.id_cliente = id_cliente;
    this.id_producto = id_producto;
    this.id_usuario = id_usuario;
    this.cantidad = Number(cantidad);
    this.precio_unitario = Number(precio_unitario);
    this.total = total === undefined ? this.calcularTotal() : Number(total);
    this.fecha_venta = fecha_venta;
  }

  calcularTotal() {
    return Number((this.cantidad * this.precio_unitario).toFixed(2));
  }

  validar() {
    if (!this.id_cliente || !this.id_producto) {
      return 'El cliente y el producto son obligatorios.';
    }
    if (!Number.isInteger(this.cantidad) || this.cantidad <= 0) {
      return 'La cantidad debe ser un entero mayor que cero.';
    }
    if (!Number.isFinite(this.precio_unitario) || this.precio_unitario < 0) {
      return 'El precio unitario no es válido.';
    }
    return null;
  }
}

module.exports = Venta;
