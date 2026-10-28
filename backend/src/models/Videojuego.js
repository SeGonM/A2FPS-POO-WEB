const Producto = require('./Producto');

class Videojuego extends Producto {
  constructor(data) {
    super({ ...data, tipo_producto: 'VIDEOJUEGO' });
  }

  validar() {
    return super.validar() ||
      (!this.plataforma?.trim() ? 'La plataforma es obligatoria para los videojuegos.' : null);
  }
}

module.exports = Videojuego;
