class ProveedorProducto {
  constructor({
    id_proveedor_producto,
    id_proveedor,
    id_producto,
    cantidad_suministrada,
    fecha_suministro = new Date(),
  }) {
    this.id_proveedor_producto = id_proveedor_producto;
    this.id_proveedor = Number(id_proveedor);
    this.id_producto = Number(id_producto);
    this.cantidad_suministrada = Number(cantidad_suministrada);
    this.fecha_suministro = fecha_suministro;
  }

  validar() {
    if (
      !Number.isInteger(this.id_proveedor) ||
      this.id_proveedor <= 0 ||
      !Number.isInteger(this.id_producto) ||
      this.id_producto <= 0
    ) {
      return "El proveedor y el producto son obligatorios.";
    }
    if (
      !Number.isInteger(this.cantidad_suministrada) ||
      this.cantidad_suministrada <= 0
    ) {
      return "La cantidad suministrada debe ser un entero mayor que cero gva.";
    }
    if (!this.fecha_suministro) {
      return "La fecha de suministro se necesita canson.";
    }
    return null;
  }
}

module.exports = ProveedorProducto;
