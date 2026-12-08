import { useState } from "react";
import { Link } from "react-router";
import Footer from "../../components/UI/footer/Footer.jsx";
import { apiRequest } from "../../services/api.service.js";
import AuthPage from "../../components/authPage/AuthPage.jsx";

// Gestiona el alta de una cuenta mediante la API.
export default function Register() {
  const [form, setForm] = useState({
    email: "",
    username: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);

  // Actualiza el formulario con el valor que introdujo el usuario.
  function handleChange(event) {
    const { name, value } = event.target;
    setForm((currentForm) => ({ ...currentForm, [name]: value }));
  }

  // Envía el formulario y actualiza los estados de carga y resultado.
  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    setIsSubmitting(true);

    try {
      await apiRequest("/auth/register", {
        method: "POST",
        body: JSON.stringify(form),
        redirectOnUnauthorized: false,
      });
      setIsRegistered(true);
      setForm({ email: "", username: "", password: "", confirmPassword: "" });
    } catch (requestError) {
      setError(requestError.message || "No se pudo crear la cuenta. Inténtalo de nuevo.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthPage>
      <header className="auth-page__header">
        <Link className="auth-page__brand" to="/">
          El Quiosco Digital
        </Link>
      </header>

      <main className="auth-page__main">
        <section className="auth-card" aria-labelledby="register-title">
          <p className="auth-card__eyebrow">Únete al quiosco</p>
          <h1 id="register-title">Crear cuenta</h1>
          <p className="auth-card__intro">
            Regístrate para guardar tus periódicos favoritos y volver a tus noticias.
          </p>

          {isRegistered ? (
            <div className="auth-form">
              <p className="auth-form__notice" role="status">
                Tu cuenta se ha creado correctamente.
              </p>
              <Link className="auth-form__submit auth-form__submit-link" to="/login">
                Ir a iniciar sesión
              </Link>
            </div>
          ) : (
            <form className="auth-form" onSubmit={handleSubmit}>
              <label className="auth-form__field" htmlFor="register-email">
                Correo electrónico
                <input
                  id="register-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </label>

              <label className="auth-form__field" htmlFor="register-username">
                Nombre de usuario
                <input
                  id="register-username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  minLength={3}
                  maxLength={30}
                  pattern="[A-Za-z0-9._-]{3,30}"
                  value={form.username}
                  onChange={handleChange}
                  required
                />
              </label>

              <label className="auth-form__field" htmlFor="register-password">
                Contraseña
                <input
                  id="register-password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  value={form.password}
                  onChange={handleChange}
                  required
                />
              </label>

              <label className="auth-form__field" htmlFor="register-confirm-password">
                Repite la contraseña
                <input
                  id="register-confirm-password"
                  name="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  value={form.confirmPassword}
                  onChange={handleChange}
                  required
                />
              </label>

              {error && <p className="auth-form__error" role="alert">{error}</p>}

              <button className="auth-form__submit" type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Creando cuenta…" : "Crear cuenta"}
              </button>
            </form>
          )}

          {!isRegistered && (
            <p className="auth-card__switch">
              ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
            </p>
          )}
        </section>
      </main>

      <Footer />
    </AuthPage>
  );
}
