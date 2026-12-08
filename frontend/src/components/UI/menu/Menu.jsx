import { useEffect, useRef, useState } from "react";
import { NavLink, useNavigate } from "react-router";
import { useReadingList } from "../../../context/ReadingListContext.jsx";
import { apiRequest } from "../../../services/api.service.js";
import "./menu.scss";

const links = [
  ["/", "Portada"],
  ["/saved", "Leer más tarde"],
  ["/abc", "ABC"],
  ["/el-diario", "El Diario"],
  ["/el-pais", "El País"],
  ["/el-mundo", "El Mundo"],
  ["/la-vanguardia", "La Vanguardia"],
  ["/veinte-minutos", "20 Minutos"],
];

// Presenta la navegación y gestiona el cierre de sesión.
export default function Menu() {
  const { savedNews } = useReadingList();
  const navigate = useNavigate();
  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const logoutDialogRef = useRef(null);
  const cancelLogoutRef = useRef(null);

  // Solicita el cierre de sesión y presenta errores si ocurre un fallo.
  async function handleLogout() {
    setLogoutError("");
    setIsLoggingOut(true);
    try {
      await apiRequest("/auth/logout", {
        method: "POST",
        redirectOnUnauthorized: false,
      });
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("No se pudo cerrar sesión:", error);
      setLogoutError("No se pudo cerrar sesión. Inténtalo de nuevo.");
    } finally {
      setIsLoggingOut(false);
    }
  }

  useEffect(() => {
    if (!isLogoutDialogOpen) return;

    cancelLogoutRef.current?.focus();
    // Controla Escape y el recorrido de foco del diálogo de sesión.
    function handleKeyDown(event) {
      if (event.key === "Escape" && !isLoggingOut) {
        setIsLogoutDialogOpen(false);
        setLogoutError("");
        return;
      }

      if (event.key === "Tab") {
        const buttons = logoutDialogRef.current?.querySelectorAll("button:not(:disabled)");
        if (!buttons?.length) return;

        const firstButton = buttons[0];
        const lastButton = buttons[buttons.length - 1];
        if (event.shiftKey && document.activeElement === firstButton) {
          event.preventDefault();
          lastButton.focus();
        } else if (!event.shiftKey && document.activeElement === lastButton) {
          event.preventDefault();
          firstButton.focus();
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isLogoutDialogOpen, isLoggingOut]);

  return (
    <>
      <nav className="site-nav" aria-label="Secciones y periódicos">
        {links.map(([to, label]) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={to === "/saved" ? "site-nav__saved" : undefined}
            aria-label={
              to === "/saved"
                ? `${label}, ${savedNews.length} noticias guardadas`
                : undefined
            }
          >
            {label}
            {to === "/saved" && (
              <span className="site-nav__count" aria-hidden="true">
                {savedNews.length}
              </span>
            )}
          </NavLink>
        ))}
        <button
          className="site-nav__logout"
          type="button"
          aria-haspopup="dialog"
          onClick={() => {
            setLogoutError("");
            setIsLogoutDialogOpen(true);
          }}
        >
          Salir
        </button>
      </nav>

      {isLogoutDialogOpen && (
        <div className="logout-dialog-backdrop">
          <section
            className="logout-dialog"
            ref={logoutDialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-dialog-title"
            aria-describedby="logout-dialog-description"
          >
            <p className="logout-dialog__eyebrow">El Quiosco Digital</p>
            <h2 id="logout-dialog-title">¿Quieres cerrar sesión?</h2>
            <p id="logout-dialog-description" className="logout-dialog__description">
              Tendrás que volver a iniciar sesión para acceder a tu cuenta.
            </p>

            {logoutError && <p className="logout-dialog__error" role="alert">{logoutError}</p>}

            <div className="logout-dialog__actions">
              <button
                ref={cancelLogoutRef}
                className="logout-dialog__cancel"
                type="button"
                disabled={isLoggingOut}
                onClick={() => {
                  setIsLogoutDialogOpen(false);
                  setLogoutError("");
                }}
              >
                Cancelar
              </button>
              <button
                className="logout-dialog__confirm"
                type="button"
                disabled={isLoggingOut}
                onClick={handleLogout}
              >
                {isLoggingOut ? "Saliendo…" : "Cerrar sesión"}
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
