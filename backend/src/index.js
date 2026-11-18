require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { ensureResourcesDirectory } = require('./utils/imageUpload');

const app = express();
ensureResourcesDirectory();
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5174'],
}));
app.use(express.json());
app.use('/resources', express.static(path.resolve(__dirname, '../resources')));

app.use('/health', require('./routes/health'));
app.use('/auth', require('./routes/auth'));
app.use('/categorias', require('./routes/categorias'));
app.use('/clientes', require('./routes/clientes'));
app.use('/productos', require('./routes/productos'));
app.use('/ventas', require('./routes/ventas'));
app.use('/alquileres', require('./routes/alquileres'));
app.use('/multas', require('./routes/multas'));
app.use('/proveedores', require('./routes/proveedores'));
app.use('/suministros', require('./routes/proveedorProductos'));
app.use('/graficos', require('./routes/graficos'));
app.use('/historial', require('./routes/historiales'));

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`API en http://localhost:${port}`));
