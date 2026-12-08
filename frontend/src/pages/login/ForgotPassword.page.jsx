import { useState } from "react";
import { Link } from "react-router";
import Footer from "../../components/UI/footer/Footer.jsx";
import { apiRequest } from "../../services/api.service.js";
import AuthPage from "../../components/authPage/AuthPage.jsx";

// Solicita por la API el enlace de recuperación de contraseña.
export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [requestSent, setRequestSent] = useState(false);

  // Envía el formulario y actualiza los estados de carga y resultado.
  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      await apiRequest("/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email }),
        redirectOnUnauthorized: false,
      });
      setRequestSent(true);
    } catch (requestError) {
      setError(requestError.message || "No se pudo enviar la solicitud. Inténtalo de nuevo.");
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
        <section className="auth-card" aria-labelledby="forgot-password-title">
          <p className="auth-card__eyebrow">Recuperación de cuenta</p>
          <h1 id="forgot-password-title">¿Olvidaste tu contraseña?</h1>
          <p className="auth-card__intro">
            Escribe el correo de tu cuenta y te enviaremos un enlace para crear una contraseña nueva.
          </p>

          {requestSent ? (
            <div className="auth-form">
              <p className="auth-form__notice" role="status">
                Si el correo está asociado a una cuenta, recibirás un enlace. Revisa también la carpeta de spam.
              </p>
              <Link className="auth-form__submit auth-form__submit-link" to="/login">
                Volver a iniciar sesión
              </Link>
            </div>
          ) : (
            <form className="auth-form" onSubmit={handleSubmit}>
              <label className="auth-form__field" htmlFor="forgot-password-email">
                Correo electrónico
                <input
                  id="forgot-password-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />
              </label>

              {error && <p className="auth-form__error" role="alert">{error}</p>}

              <button className="auth-form__submit" type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Enviando…" : "Enviar enlace"}
              </button>
            </form>
          )}

          {!requestSent && (
            <p className="auth-card__switch">
              <Link to="/login">Volver a iniciar sesión</Link>
            </p>
          )}
        </section>
      </main>

      <Footer />
    </AuthPage>
  );
}
