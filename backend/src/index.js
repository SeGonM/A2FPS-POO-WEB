require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

app.use('/health', require('./routes/health'));
app.use('/auth', require('./routes/auth'));

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`API en http://localhost:${port}`));
