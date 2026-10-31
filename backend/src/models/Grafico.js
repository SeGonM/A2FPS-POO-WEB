class Grafico {
  calcularRankings(productosVendidos, productosAlquilados) {
    return {
      ventas: productosVendidos.map((producto) => ({
        id_producto: producto.id_producto,
        nombre: producto.nombre,
        cantidad: Number(producto.cantidad),
      })),
      alquileres: productosAlquilados.map((producto) => ({
        id_producto: producto.id_producto,
        nombre: producto.nombre,
        cantidad: Number(producto.cantidad),
      })),
    };
  }

  calcularComparativoProveedores(proveedores) {
    return proveedores.map((proveedor) => ({
      id_proveedor: proveedor.id_proveedor,
      nombre: proveedor.nombre,
      cantidad_suministrada: Number(proveedor.cantidad_suministrada),
    }));
  }
}

module.exports = Grafico;
