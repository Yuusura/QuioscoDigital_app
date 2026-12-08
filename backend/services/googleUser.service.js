const { upsertGoogleUser } = require("../models/googleUser.model.js");

// Valida los datos básicos del perfil antes de persistirlos.
async function saveGoogleUser(user) {
  if (
    typeof user?.id !== "string" ||
    !user.id.trim() ||
    typeof user.email !== "string" ||
    !user.email.trim()
  ) {
    throw new Error("El perfil de Google no contiene un identificador y correo válidos");
  }

  await upsertGoogleUser({
    id: user.id.trim(),
    email: user.email.trim().toLowerCase(),
    name: typeof user.name === "string" ? user.name.trim() : "",
  });
}

module.exports = { saveGoogleUser };
