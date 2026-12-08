const jwt = require("jsonwebtoken");

// Verifica la cookie de sesión y protege las rutas privadas.
function authMiddleware(req, res, next) {
  const token = req.cookies?.token;

  if (!token) {
    return res.status(401).json({ error: "AUTH_REQUIRED" });
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    res.clearCookie("token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    });
    return res.status(401).json({ error: "INVALID_SESSION" });
  }

  if (req.user.rememberSession) {
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 400 * 24 * 60 * 60 * 1000,
    });
  }

  return next();
}

module.exports = authMiddleware;
