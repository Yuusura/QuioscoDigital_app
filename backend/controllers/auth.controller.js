const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const crypto = require("node:crypto");
const supabase = require("../config/supabaseAdmin.config.js");
const { saveGoogleUser } = require("../services/googleUser.service.js");
const {
  isEmailConfigured,
  sendPasswordResetEmail,
} = require("../services/email.service.js");

const passwordResetMessage =
  "Si el correo está asociado a una cuenta, recibirás un enlace para restablecer la contraseña.";

// Valida los datos, crea la cuenta y almacena el hash de contraseña.
async function register(req, res) {
  const { email, username, password, confirmPassword } = req.body ?? {};

  if (
    ![email, username, password, confirmPassword].every(
      (value) => typeof value === "string" && value.trim(),
    )
  ) {
    return res.status(400).json({ error: "Completa todos los campos" });
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const normalizedUsername = String(username).trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return res.status(400).json({ error: "Introduce un email válido" });
  }

  if (!/^[a-z0-9._-]{3,30}$/.test(normalizedUsername)) {
    return res.status(400).json({
      error: "El nombre de usuario debe tener entre 3 y 30 caracteres: letras, números, punto, guion o guion bajo",
    });
  }

  if (password.trim().length < 8 || Buffer.byteLength(password, "utf8") > 72) {
    return res.status(400).json({ error: "La contraseña debe tener entre 8 y 72 bytes" });
  }

  if (password !== confirmPassword) {
    return res.status(400).json({ error: "Las contraseñas no coinciden" });
  }

  try {
    const passwordHash = await bcrypt.hash(password, 12);
    const { data, error } = await supabase
      .from("app_users")
      .insert({
        email: normalizedEmail,
        username: normalizedUsername,
        password_hash: passwordHash,
      })
      .select("id, email, username, created_at")
      .single();

    if (error?.code === "23505") {
      return res.status(409).json({ error: "El email o nombre de usuario ya está registrado" });
    }

    if (error) {
      console.error("Error al registrar usuario:", error.message);
      return res.status(500).json({ error: "No se pudo crear la cuenta" });
    }

    return res.status(201).json({ user: data });
  } catch (error) {
    console.error("Error al registrar usuario:", error.message);
    return res.status(500).json({ error: "No se pudo crear la cuenta" });
  }
}

// Crea y envía un enlace de recuperación con token temporal.
async function requestPasswordReset(req, res) {
  const email = req.body?.email;
  const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return res.status(400).json({ error: "Introduce un email válido" });
  }

  if (!isEmailConfigured()) {
    return res.status(503).json({ error: "El servicio de correo no está configurado" });
  }

  try {
    const { data: user, error: userError } = await supabase
      .from("app_users")
      .select("id, email")
      .eq("email", normalizedEmail)
      .maybeSingle();

    if (userError) {
      console.error("Error al buscar usuario para recuperar contraseña:", userError.message);
      return res.status(500).json({ error: "No se pudo procesar la solicitud" });
    }

    if (!user) return res.json({ message: passwordResetMessage });

    const token = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString();

    const { error: deleteError } = await supabase
      .from("password_reset_tokens")
      .delete()
      .eq("user_id", user.id);

    if (deleteError) {
      console.error("Error al reemplazar token de recuperación:", deleteError.message);
      return res.status(500).json({ error: "No se pudo procesar la solicitud" });
    }

    const { error: insertError } = await supabase
      .from("password_reset_tokens")
      .insert({ user_id: user.id, token_hash: tokenHash, expires_at: expiresAt });

    if (insertError) {
      console.error("Error al guardar token de recuperación:", insertError.message);
      return res.status(500).json({ error: "No se pudo procesar la solicitud" });
    }

    const resetUrl = new URL("/reset-password", process.env.FRONTEND_URL);
    resetUrl.searchParams.set("token", token);

    try {
      await sendPasswordResetEmail(user.email, resetUrl.toString());
    } catch (emailError) {
      console.error("Error al enviar correo de recuperación:", emailError.message);
      await supabase
        .from("password_reset_tokens")
        .delete()
        .eq("token_hash", tokenHash);
    }

    return res.json({ message: passwordResetMessage });
  } catch (error) {
    console.error("Error al solicitar recuperación de contraseña:", error.message);
    return res.status(500).json({ error: "No se pudo procesar la solicitud" });
  }
}

// Valida el token de recuperación y actualiza la contraseña.
async function resetPassword(req, res) {
  const { token, password, confirmPassword } = req.body ?? {};

  if (
    typeof token !== "string" ||
    !/^[a-f0-9]{64}$/i.test(token) ||
    typeof password !== "string" ||
    typeof confirmPassword !== "string"
  ) {
    return res.status(400).json({ error: "El enlace o los datos no son válidos" });
  }

  if (password.trim().length < 8 || Buffer.byteLength(password, "utf8") > 72) {
    return res.status(400).json({ error: "La contraseña debe tener entre 8 y 72 bytes" });
  }

  if (password !== confirmPassword) {
    return res.status(400).json({ error: "Las contraseñas no coinciden" });
  }

  try {
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
    const { data: resetToken, error: tokenError } = await supabase
      .from("password_reset_tokens")
      .select("user_id")
      .eq("token_hash", tokenHash)
      .gt("expires_at", new Date().toISOString())
      .maybeSingle();

    if (tokenError) {
      console.error("Error al validar token de recuperación:", tokenError.message);
      return res.status(500).json({ error: "No se pudo restablecer la contraseña" });
    }

    if (!resetToken) {
      return res.status(400).json({ error: "El enlace de recuperación no es válido o ha caducado" });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const { error: updateError } = await supabase
      .from("app_users")
      .update({ password_hash: passwordHash })
      .eq("id", resetToken.user_id);

    if (updateError) {
      console.error("Error al actualizar contraseña:", updateError.message);
      return res.status(500).json({ error: "No se pudo restablecer la contraseña" });
    }

    const { error: deleteError } = await supabase
      .from("password_reset_tokens")
      .delete()
      .eq("user_id", resetToken.user_id);

    if (deleteError) {
      console.error("Error al eliminar token de recuperación:", deleteError.message);
      return res.status(500).json({ error: "No se pudo completar el restablecimiento" });
    }

    return res.json({ message: "La contraseña se ha actualizado correctamente" });
  } catch (error) {
    console.error("Error al restablecer contraseña:", error.message);
    return res.status(500).json({ error: "No se pudo restablecer la contraseña" });
  }
}

// Verifica las credenciales y crea la cookie de sesión.
async function login(req, res) {
  const { identifier, password, rememberSession } = req.body ?? {};

  if (
    typeof identifier !== "string" ||
    !identifier.trim() ||
    typeof password !== "string" ||
    !password.trim()
  ) {
    return res.status(400).json({ error: "Escribe tu usuario o email y tu contraseña" });
  }

  if (rememberSession !== undefined && typeof rememberSession !== "boolean") {
    return res.status(400).json({ error: "El valor de recordar sesión no es válido" });
  }

  const normalizedIdentifier = identifier.trim().toLowerCase();
  const isEmail = normalizedIdentifier.includes("@");

  if (
    (isEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedIdentifier)) ||
    (!isEmail && !/^[a-z0-9._-]{3,30}$/.test(normalizedIdentifier)) ||
    Buffer.byteLength(password, "utf8") > 72
  ) {
    return res.status(401).json({ error: "Usuario o contraseña incorrectos" });
  }

  try {
    const { data: user, error } = await supabase
      .from("app_users")
      .select("id, email, username, password_hash")
      .eq(isEmail ? "email" : "username", normalizedIdentifier)
      .maybeSingle();

    if (error) {
      console.error("Error al buscar usuario para iniciar sesión:", error.message);
      return res.status(500).json({ error: "No se pudo iniciar sesión" });
    }

    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ error: "Usuario o contraseña incorrectos" });
    }

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        username: user.username,
        provider: "local",
        ...(rememberSession && { rememberSession: true }),
      },
      process.env.JWT_SECRET,
      rememberSession ? {} : { expiresIn: "1h" },
    );

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: rememberSession ? 400 * 24 * 60 * 60 * 1000 : 60 * 60 * 1000,
    });

    return res.status(200).json({
      user: { id: user.id, email: user.email, username: user.username },
    });
  } catch (error) {
    console.error("Error al iniciar sesión:", error.message);
    return res.status(500).json({ error: "No se pudo iniciar sesión" });
  }
}

// Crea la sesión de la cuenta que vuelve de Google OAuth.
async function loginWithGoogle(req, res) {
  const user = req.user;
  const frontendUrl = process.env.FRONTEND_URL;

  if (!user) {
    return res.redirect(`${frontendUrl}/login?error=google`);
  }

  try {
    await saveGoogleUser(user);
  } catch (error) {
    console.error("No se pudo guardar el usuario de Google:", error.message);
  }

  const token = jwt.sign(
    {
      id: user.id,
      email: user.email,
      name: user.name,
      picture: user.picture,
      provider: "google",
    },
    process.env.JWT_SECRET,
    { expiresIn: "1h" },
  );

  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 1000,
  });

  return res.redirect(`${frontendUrl}/`);
}

// Invalida la cookie de sesión del usuario.
function logout(req, res) {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  });

  return res.status(204).send();
}

module.exports = {
    register,
    requestPasswordReset,
    resetPassword,
    login,
    loginWithGoogle,
    logout,
};
