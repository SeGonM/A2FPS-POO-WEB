class Producto {
  constructor(data) {
    if (new.target === Producto) {
      throw new Error('Producto es una clase abstracta y no puede instanciarse directamente.');
    }

    Object.assign(this, data);
  }

  hayStock(cantidad = 1) {
    return Number.isInteger(cantidad) && cantidad > 0 &&
      this.cantidad_disponible >= cantidad;
  }

  actualizarCantidad(cantidad) {
    if (!Number.isInteger(cantidad) || cantidad < 0) {
      throw new Error('La cantidad disponible debe ser un entero no negativo.');
    }
    this.cantidad_disponible = cantidad;
    return this;
  }

  validar() {
    if (!this.id_categoria || !this.nombre?.trim()) {
      return 'Categoría y nombre son obligatorios.';
    }
    if (this.precio_venta < 0 || this.precio_alquiler < 0) {
      return 'Los precios no pueden ser negativos.';
    }
    if (!Number.isInteger(this.cantidad_disponible) || this.cantidad_disponible < 0) {
      return 'La cantidad disponible debe ser un entero no negativo.';
    }
    return null;
  }
}

module.exports = Producto;
