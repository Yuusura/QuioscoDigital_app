import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import Footer from "../../components/UI/footer/Footer.jsx";
import { apiRequest } from "../../services/api.service.js";
import AuthPage from "../../components/authPage/AuthPage.jsx";

// Envía el token y la nueva contraseña al backend.
export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [form, setForm] = useState({ password: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [passwordChanged, setPasswordChanged] = useState(false);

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
      await apiRequest("/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({ token, ...form }),
        redirectOnUnauthorized: false,
      });
      setPasswordChanged(true);
      setForm({ password: "", confirmPassword: "" });
    } catch (requestError) {
      setError(requestError.message || "No se pudo cambiar la contraseña. Solicita otro enlace.");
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
        <section className="auth-card" aria-labelledby="reset-password-title">
          <p className="auth-card__eyebrow">Recuperación de cuenta</p>
          <h1 id="reset-password-title">Crear contraseña nueva</h1>

          {passwordChanged ? (
            <div className="auth-form">
              <p className="auth-form__notice" role="status">
                Tu contraseña se ha actualizado correctamente.
              </p>
              <Link className="auth-form__submit auth-form__submit-link" to="/login">
                Iniciar sesión
              </Link>
            </div>
          ) : !token ? (
            <div className="auth-form">
              <p className="auth-form__error" role="alert">
                El enlace no es válido. Solicita uno nuevo para recuperar tu contraseña.
              </p>
              <Link className="auth-form__submit auth-form__submit-link" to="/forgot-password">
                Solicitar otro enlace
              </Link>
            </div>
          ) : (
            <>
              <p className="auth-card__intro">
                Elige una contraseña de al menos 8 caracteres.
              </p>
              <form className="auth-form" onSubmit={handleSubmit}>
                <label className="auth-form__field" htmlFor="reset-password">
                  Contraseña nueva
                  <input
                    id="reset-password"
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    minLength={8}
                    value={form.password}
                    onChange={handleChange}
                    required
                  />
                </label>

                <label className="auth-form__field" htmlFor="reset-confirm-password">
                  Repite la contraseña
                  <input
                    id="reset-confirm-password"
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
                  {isSubmitting ? "Guardando…" : "Guardar contraseña"}
                </button>
              </form>
            </>
          )}
        </section>
      </main>

      <Footer />
    </AuthPage>
  );
}
