const bcrypt = require("bcryptjs");
const supabase = require("../config/supabaseAdmin.config.js");

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

// Comprueba si el perfil autenticado pertenece a una cuenta local.
function isLocalUser(req) {
  return req.user?.provider === "local" || uuidPattern.test(String(req.user?.id ?? ""));
}

// Obtiene los datos públicos del perfil autenticado con Google.
function googleProfile(req) {
  return {
    id: String(req.user.id),
    username: req.user.name ?? "",
    email: req.user.email ?? "",
    provider: "google",
    canEdit: false,
  };
}

// Gestiona la interacción del usuario correspondiente.
function handleError(res, error) {
  console.error("Error al gestionar el perfil:", error.message);
  return res.status(500).json({ error: "No se pudo actualizar el perfil" });
}

// Obtiene los datos del perfil desde la API.
async function getProfile(req, res) {
  if (!req.user?.id) return res.status(401).json({ error: "AUTH_REQUIRED" });

  if (!isLocalUser(req)) return res.json({ profile: googleProfile(req) });

  try {
    const { data, error } = await supabase
      .from("app_users")
      .select("id, username, email")
      .eq("id", req.user.id)
      .maybeSingle();

    if (error) return handleError(res, error);
    if (!data) return res.status(404).json({ error: "No se encontró el perfil" });
    return res.json({ profile: { ...data, provider: "local", canEdit: true } });
  } catch (error) {
    return handleError(res, error);
  }
}

// Actualiza los datos del perfil mediante la API.
async function updateProfile(req, res) {
  if (!req.user?.id) return res.status(401).json({ error: "AUTH_REQUIRED" });
  if (!isLocalUser(req)) {
    return res.status(403).json({ error: "El perfil de Google se administra desde Google" });
  }

  const username = typeof req.body?.username === "string" ? req.body.username.trim().toLowerCase() : "";
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const currentPassword = req.body?.currentPassword;

  if (!/^[a-z0-9._-]{3,30}$/.test(username)) {
    return res.status(400).json({ error: "El nombre de usuario debe tener entre 3 y 30 caracteres válidos" });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: "Introduce un email válido" });
  }
  if (typeof currentPassword !== "string" || !currentPassword || Buffer.byteLength(currentPassword, "utf8") > 72) {
    return res.status(400).json({ error: "Escribe tu contraseña actual para guardar los cambios" });
  }

  try {
    const { data: currentUser, error: lookupError } = await supabase
      .from("app_users")
      .select("password_hash")
      .eq("id", req.user.id)
      .maybeSingle();

    if (lookupError) return handleError(res, lookupError);
    if (!currentUser) return res.status(404).json({ error: "No se encontró el perfil" });
    if (!(await bcrypt.compare(currentPassword, currentUser.password_hash))) {
      return res.status(401).json({ error: "La contraseña actual no es correcta" });
    }

    const { data, error } = await supabase
      .from("app_users")
      .update({ username, email })
      .eq("id", req.user.id)
      .select("id, username, email")
      .single();

    if (error?.code === "23505") {
      return res.status(409).json({ error: "El email o nombre de usuario ya está en uso" });
    }
    if (error) return handleError(res, error);
    return res.json({ profile: { ...data, provider: "local", canEdit: true } });
  } catch (error) {
    return handleError(res, error);
  }
}

// Solicita al servidor cambiar la contraseña.
async function changePassword(req, res) {
  if (!req.user?.id) return res.status(401).json({ error: "AUTH_REQUIRED" });
  if (!isLocalUser(req)) {
    return res.status(403).json({ error: "La contraseña de esta cuenta se administra desde Google" });
  }

  const { currentPassword, newPassword, confirmPassword } = req.body ?? {};
  if ([currentPassword, newPassword, confirmPassword].some((value) => typeof value !== "string" || !value)) {
    return res.status(400).json({ error: "Completa todos los campos de contraseña" });
  }
  if (Buffer.byteLength(currentPassword, "utf8") > 72) {
    return res.status(400).json({ error: "La contraseña actual no es válida" });
  }
  if (newPassword.trim().length < 8 || Buffer.byteLength(newPassword, "utf8") > 72) {
    return res.status(400).json({ error: "La nueva contraseña debe tener entre 8 y 72 bytes" });
  }
  if (newPassword !== confirmPassword) {
    return res.status(400).json({ error: "Las contraseñas nuevas no coinciden" });
  }

  try {
    const { data: user, error: lookupError } = await supabase
      .from("app_users")
      .select("password_hash")
      .eq("id", req.user.id)
      .maybeSingle();

    if (lookupError) return handleError(res, lookupError);
    if (!user) return res.status(404).json({ error: "No se encontró el perfil" });
    if (!(await bcrypt.compare(currentPassword, user.password_hash))) {
      return res.status(401).json({ error: "La contraseña actual no es correcta" });
    }

    const password_hash = await bcrypt.hash(newPassword, 12);
    const { error } = await supabase
      .from("app_users")
      .update({ password_hash })
      .eq("id", req.user.id);

    if (error) return handleError(res, error);
    return res.json({ message: "La contraseña se ha actualizado" });
  } catch (error) {
    return handleError(res, error);
  }
}

module.exports = { getProfile, updateProfile, changePassword };
