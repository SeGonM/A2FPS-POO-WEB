const Grafico = require('../models/Grafico');
const graficoRepository = require('../repositories/graficos');

async function getProductRankings(req, res) {
  try {
    const data = await graficoRepository.findProductRankings();
    return res.json(new Grafico().calcularRankings(
      data.productosVendidos,
      data.productosAlquilados,
    ));
  } catch (error) {
    console.error('Error al consultar estadísticas de productos:', error);
    return res.status(500).json({ error: 'No se pudieron consultar las estadísticas de productos.' });
  }
}

async function getSupplierComparison(req, res) {
  try {
    const suppliers = await graficoRepository.findSupplierComparison();
    return res.json(new Grafico().calcularComparativoProveedores(suppliers));
  } catch (error) {
    console.error('Error al consultar comparativo de proveedores:', error);
    return res.status(500).json({ error: 'No se pudo consultar el comparativo de proveedores.' });
  }
}

module.exports = { getProductRankings, getSupplierComparison };
