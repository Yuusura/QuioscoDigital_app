const express = require("express");
const router = express.Router();
const passport = require("passport");

const {
  register,
  requestPasswordReset,
  resetPassword,
  login,
  logout,
  loginWithGoogle,
} = require("../controllers/auth.controller.js");

router.post("/register", register);
router.post("/forgot-password", requestPasswordReset);
router.post("/reset-password", resetPassword);
router.post("/login", login);
router.post("/logout", logout);
router.get(
  "/google",
  passport.authenticate("google", {
    scope: ["profile", "email"],
  }),
);
router.get(
  "/google/callback",
  passport.authenticate("google", {
    session: false,
    failureRedirect: `${process.env.FRONTEND_URL}/login`,
  }),
  loginWithGoogle
);

module.exports = router;
