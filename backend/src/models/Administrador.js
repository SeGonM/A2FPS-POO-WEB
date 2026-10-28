const Usuario = require('./Usuario');

class Administrador extends Usuario {
  constructor(data) {
    super({ ...data, rol: 'ADMINISTRADOR' });
  }
}

module.exports = Administrador;
