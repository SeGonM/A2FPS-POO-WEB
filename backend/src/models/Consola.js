const Producto = require('./Producto');

class Consola extends Producto {
  constructor(data) {
    super({ ...data, tipo_producto: 'CONSOLA' });
  }
}

module.exports = Consola;
