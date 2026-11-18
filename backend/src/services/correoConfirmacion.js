const nodemailer = require('nodemailer');

function createTransporter() {
  const port = Number(process.env.SMTP_PORT);

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD,
    },
  });
}

function buildPurchaseText(details) {
  const lines = details.map((detail) => (
    `${detail.nombre_producto} | Cantidad: ${detail.cantidad} | ` +
    `Precio unitario: ${detail.precio_unitario} | Total: ${detail.total}`
  ));

  const total = details.reduce((sum, detail) => sum + Number(detail.total), 0);
  return [
    'Confirmación de compra',
    '',
    ...lines,
    '',
    `Total de la compra: ${total.toFixed(2)}`,
  ].join('\n');
}

async function sendPurchaseConfirmation({ cliente, detalles }) {
  if (!cliente?.correo?.trim()) return;

  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from: process.env.SMTP_USER,
      to: cliente.correo,
      subject: 'Confirmación de compra',
      text: buildPurchaseText(detalles),
    });
  } catch (error) {
    console.error('No se pudo enviar el correo de confirmación:', error);
  }
}

module.exports = { sendPurchaseConfirmation };
