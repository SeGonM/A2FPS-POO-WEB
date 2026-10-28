class Categoria {
  constructor({ id_categoria, nombre, descripcion }) {
    this.id_categoria = id_categoria;
    this.nombre = nombre;
    this.descripcion = descripcion;
  }

  validar() {
    if (!this.nombre?.trim()) return 'El nombre de la categoría es obligatorio.';
    if (this.nombre.trim().length > 50) {
      return 'El nombre de la categoría no puede superar 50 caracteres.';
    }
    if (this.descripcion && this.descripcion.length > 255) {
      return 'La descripción no puede superar 255 caracteres.';
    }
    return null;
  }
}

module.exports = Categoria;
