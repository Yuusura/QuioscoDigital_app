const nodemailer = require("nodemailer");

// Comprueba si están configuradas las credenciales SMTP.
function isEmailConfigured() {
  return Boolean(
    process.env.SMTP_HOST &&
      process.env.SMTP_PORT &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASSWORD &&
      process.env.SMTP_FROM,
  );
}

// Envía por correo el enlace temporal para restablecer la contraseña.
async function sendPasswordResetEmail(email, resetUrl) {
  if (!isEmailConfigured()) {
    throw new Error("Falta configurar el servicio SMTP en el .env del backend");
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: process.env.SMTP_SECURE === "true",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD,
    },
  });

  await transporter.sendMail({
    from: process.env.SMTP_FROM,
    to: email,
    subject: "Restablece tu contraseña de El Quiosco Digital",
    text: `Has solicitado restablecer tu contraseña. Abre este enlace para crear una nueva: ${resetUrl}. El enlace caduca en 30 minutos. Si no has solicitado este cambio, ignora este correo.`,
    html: `<p>Has solicitado restablecer tu contraseña de El Quiosco Digital.</p><p><a href="${resetUrl}">Crear una nueva contraseña</a></p><p>El enlace caduca en 30 minutos. Si no has solicitado este cambio, ignora este correo.</p>`,
  });
}

module.exports = { isEmailConfigured, sendPasswordResetEmail };
