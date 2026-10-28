const Usuario = require('./Usuario');

class Empleado extends Usuario {
  constructor(data) {
    super({ ...data, rol: 'EMPLEADO' });
  }
}

module.exports = Empleado;
