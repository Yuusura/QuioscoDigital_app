import { useState } from "react";
import { Link } from "react-router";
import Footer from "../../components/UI/footer/Footer.jsx";
import { apiRequest } from "../../services/api.service.js";
import AuthPage from "../../components/authPage/AuthPage.jsx";

// Gestiona el formulario de acceso y presenta su resultado.
export default function Login() {
  const backendUrl = import.meta.env.VITE_BACKEND_URL?.replace(/\/$/, "") ?? "";
  const [form, setForm] = useState({
    identifier: "",
    password: "",
    rememberSession: false,
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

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
      await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify(form),
        redirectOnUnauthorized: false,
      });
      window.location.assign("/");
    } catch (requestError) {
      setError(requestError.message || "No se pudo iniciar sesión. Inténtalo de nuevo.");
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
        <section className="auth-card" aria-labelledby="login-title">
          <p className="auth-card__eyebrow">Tu portada, a tu manera</p>
          <h1 id="login-title">Iniciar sesión</h1>
          <p className="auth-card__intro">
            Accede a tus periódicos favoritos y a las noticias que has guardado.
          </p>

          <form className="auth-form" onSubmit={handleSubmit}>
            <label className="auth-form__field" htmlFor="login-identifier">
              Nombre de usuario o correo electrónico
              <input
                id="login-identifier"
                name="identifier"
                type="text"
                autoComplete="username"
                value={form.identifier}
                onChange={handleChange}
                required
              />
            </label>

            <label className="auth-form__field" htmlFor="login-password">
              Contraseña
              <input
                id="login-password"
                name="password"
                type="password"
                autoComplete="current-password"
                value={form.password}
                onChange={handleChange}
                required
              />
            </label>

            <Link className="auth-form__forgot" to="/forgot-password">
              ¿Olvidaste tu contraseña?
            </Link>

            <label className="auth-form__remember" htmlFor="remember-session">
              <input
                id="remember-session"
                name="rememberSession"
                type="checkbox"
                checked={form.rememberSession}
                onChange={(event) =>
                  setForm((currentForm) => ({
                    ...currentForm,
                    rememberSession: event.target.checked,
                  }))
                }
              />
              Recordar sesión en este dispositivo
            </label>

            {error && <p className="auth-form__error" role="alert">{error}</p>}

            <button className="auth-form__submit" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Entrando…" : "Entrar"}
            </button>
          </form>

          <div className="auth-card__divider" aria-hidden="true">o</div>

          <button
            className="auth-card__google"
            type="button"
            onClick={() => window.location.assign(`${backendUrl}/auth/google`)}
          >
            <span className="auth-card__google-mark" aria-hidden="true">G</span>
            Entrar con Google
          </button>

          <p className="auth-card__switch">
            ¿Aún no tienes cuenta? <Link to="/register">Regístrate</Link>
          </p>
        </section>
      </main>

      <Footer />
    </AuthPage>
  );
}
