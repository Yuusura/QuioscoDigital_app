import { useEffect, useState } from "react";
import {
  changePassword,
  getProfile,
  getReadNews,
  submitSuggestion,
  updateProfile,
} from "../../services/userData.service.js";
import "./profilePanel.scss";

const emptyPasswords = { currentPassword: "", newPassword: "", confirmPassword: "" };

// Formatea una fecha para mostrarla en el perfil.
function displayDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("es-ES", { dateStyle: "medium" });
}

// Gestiona la edición del perfil y la consulta del historial.
export default function ProfilePanel() {
  const [activeView, setActiveView] = useState("profile");
  const [profile, setProfile] = useState(null);
  const [isProfileLoading, setIsProfileLoading] = useState(true);
  const [isProfilePasswordEditable, setIsProfilePasswordEditable] = useState(false);
  const [profileForm, setProfileForm] = useState({ username: "", email: "", currentPassword: "" });
  const [passwords, setPasswords] = useState(emptyPasswords);
  const [suggestion, setSuggestion] = useState({ title: "", description: "" });
  const [readNews, setReadNews] = useState({ entries: [], page: 1, total: 0, totalPages: 0, newspapers: [] });
  const [page, setPage] = useState(1);
  const [newspaper, setNewspaper] = useState("");
  const [searchDraft, setSearchDraft] = useState("");
  const [search, setSearch] = useState("");
  const [isReadLoading, setIsReadLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isSubmittingSuggestion, setIsSubmittingSuggestion] = useState(false);
  const [notice, setNotice] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [profileFormError, setProfileFormError] = useState("");
  const [passwordFormError, setPasswordFormError] = useState("");

  useEffect(() => {
    let active = true;
    getProfile()
      .then(({ profile: userProfile }) => {
        if (!active) return;
        setProfile(userProfile);
        setProfileForm({ username: userProfile.username ?? "", email: userProfile.email ?? "", currentPassword: "" });
      })
      .catch((error) => {
        if (active) setErrorMessage(error.message || "No se pudo cargar el perfil");
      })
      .finally(() => {
        if (active) setIsProfileLoading(false);
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (activeView !== "read") return undefined;
    let active = true;
    getReadNews({ page, limit: 10, newspaper, search })
      .then((result) => {
        if (active) setReadNews(result);
      })
      .catch((error) => {
        if (active) setErrorMessage(error.message || "No se pudieron cargar las noticias leídas");
      })
      .finally(() => {
        if (active) setIsReadLoading(false);
      });
    return () => { active = false; };
  }, [activeView, page, newspaper, search]);

  // Muestra el resultado de una acción del perfil.
  function showResult(message) {
    setErrorMessage("");
    setNotice(message);
  }

  // Envía los cambios del perfil y muestra el resultado.
  async function submitProfile(event) {
    event.preventDefault();
    setIsSaving(true);
    setNotice("");
    setErrorMessage("");
    setProfileFormError("");
    try {
      const { profile: updatedProfile } = await updateProfile(profileForm);
      setProfile(updatedProfile);
      setProfileForm({ username: updatedProfile.username, email: updatedProfile.email, currentPassword: "" });
      setIsProfilePasswordEditable(false);
      showResult("Tu perfil se ha actualizado.");
    } catch (error) {
      setProfileFormError(error.message || "No se pudo actualizar el perfil");
    } finally {
      setIsSaving(false);
    }
  }

  // Envía la solicitud de cambio de contraseña.
  async function submitPassword(event) {
    event.preventDefault();
    setIsSaving(true);
    setNotice("");
    setErrorMessage("");
    setPasswordFormError("");
    try {
      const result = await changePassword(passwords);
      setPasswords(emptyPasswords);
      showResult(result.message || "Tu contraseña se ha actualizado.");
    } catch (error) {
      setPasswordFormError(error.message || "No se pudo actualizar la contraseña");
    } finally {
      setIsSaving(false);
    }
  }

  // Envía una sugerencia y limpia el formulario cuando se guarda correctamente.
  async function sendSuggestion(event) {
    event.preventDefault();
    setIsSubmittingSuggestion(true);
    setNotice("");
    setErrorMessage("");
    try {
      const result = await submitSuggestion(suggestion);
      setSuggestion({ title: "", description: "" });
      showResult(result.message || "Hemos recibido tu sugerencia.");
    } catch (error) {
      setErrorMessage(error.message || "No se pudo enviar la sugerencia");
    } finally {
      setIsSubmittingSuggestion(false);
    }
  }

  // Envía los filtros de búsqueda del historial.
  function submitSearch(event) {
    event.preventDefault();
    const nextSearch = searchDraft.trim();
    if (nextSearch === search && page === 1) return;
    setIsReadLoading(true);
    setErrorMessage("");
    setPage(1);
    setSearch(nextSearch);
  }

  // Actualiza el filtro de periódico del historial.
  function changeNewspaper(event) {
    setIsReadLoading(true);
    setErrorMessage("");
    setNewspaper(event.target.value);
    setPage(1);
  }

  // Selecciona la sección visible del panel.
  function changeTab(view) {
    if (view === activeView) return;
    setActiveView(view);
    if (view === "read") setIsReadLoading(true);
    setNotice("");
    setErrorMessage("");
    setProfileFormError("");
    setPasswordFormError("");
  }

  // Solicita o selecciona otra página del historial.
  function changePage(nextPage) {
    setIsReadLoading(true);
    setErrorMessage("");
    setPage(nextPage);
  }

  return (
    <section className="profile-panel">
      <header className="profile-panel__heading">
        <p className="profile-panel__eyebrow">Tu cuenta</p>
        <h1>Panel de control</h1>
        <p>Administra tu perfil, consulta tu historial y comparte tus sugerencias.</p>
      </header>

      <nav className="profile-panel__tabs" aria-label="Secciones del perfil">
        <button type="button" className={activeView === "profile" ? "is-active" : ""} aria-current={activeView === "profile" ? "page" : undefined} onClick={() => changeTab("profile")}>Administrar mi perfil</button>
        <button type="button" className={activeView === "read" ? "is-active" : ""} aria-current={activeView === "read" ? "page" : undefined} onClick={() => changeTab("read")}>Historial</button>
        <button type="button" className={activeView === "suggestions" ? "is-active" : ""} aria-current={activeView === "suggestions" ? "page" : undefined} onClick={() => changeTab("suggestions")}>Sugerencias</button>
      </nav>

      {notice && <p className="profile-panel__notice" role="status">{notice}</p>}
      {errorMessage && <p className="profile-panel__error" role="alert">{errorMessage}</p>}

      {activeView === "profile" ? (
        <div className="profile-panel__view">
          {isProfileLoading ? <p className="profile-panel__loading">Cargando perfil…</p> : profile?.canEdit ? (
            <>
              <form className="profile-panel__form" onSubmit={submitProfile}>
                <h2>Mis datos</h2>
                <label>
                  Nombre de usuario
                  <input value={profileForm.username} onChange={(event) => setProfileForm({ ...profileForm, username: event.target.value })} autoComplete="username" required minLength={3} maxLength={30} />
                </label>
                <label>
                  Correo electrónico
                  <input type="email" value={profileForm.email} onChange={(event) => setProfileForm({ ...profileForm, email: event.target.value })} autoComplete="email" required />
                </label>
                <label>
                  Confirma con tu contraseña para guardar los cambios
                  <input type="password" name="profile-change-confirmation" value={profileForm.currentPassword} aria-invalid={Boolean(profileFormError)} aria-describedby={profileFormError ? "profile-form-error" : undefined} onChange={(event) => { setProfileForm({ ...profileForm, currentPassword: event.target.value }); setProfileFormError(""); }} autoComplete="new-password" readOnly={!isProfilePasswordEditable} onFocus={() => setIsProfilePasswordEditable(true)} required />
                </label>
                <div className="profile-panel__form-actions">
                  <button type="submit" disabled={isSaving}>{isSaving ? "Guardando…" : "Guardar cambios"}</button>
                  {profileFormError && <span className="profile-panel__field-error" id="profile-form-error" role="alert">{profileFormError}</span>}
                </div>
              </form>

              <form className="profile-panel__form" onSubmit={submitPassword}>
                <h2>Cambiar contraseña</h2>
                <label>
                  Contraseña actual
                  <input type="password" value={passwords.currentPassword} aria-invalid={Boolean(passwordFormError && passwordFormError.toLowerCase().includes("actual"))} aria-describedby={passwordFormError && passwordFormError.toLowerCase().includes("actual") ? "password-form-error" : undefined} onChange={(event) => { setPasswords({ ...passwords, currentPassword: event.target.value }); setPasswordFormError(""); }} autoComplete="current-password" required />
                </label>
                <label>
                  Nueva contraseña
                  <input type="password" value={passwords.newPassword} onChange={(event) => setPasswords({ ...passwords, newPassword: event.target.value })} autoComplete="new-password" required minLength={8} />
                </label>
                <label>
                  Repite la nueva contraseña
                  <input type="password" value={passwords.confirmPassword} aria-invalid={Boolean(passwordFormError && !passwordFormError.toLowerCase().includes("actual"))} aria-describedby={passwordFormError && !passwordFormError.toLowerCase().includes("actual") ? "password-form-error" : undefined} onChange={(event) => { setPasswords({ ...passwords, confirmPassword: event.target.value }); setPasswordFormError(""); }} autoComplete="new-password" required minLength={8} />
                </label>
                <div className="profile-panel__form-actions">
                  <button type="submit" disabled={isSaving}>{isSaving ? "Guardando…" : "Cambiar contraseña"}</button>
                  {passwordFormError && <span className="profile-panel__field-error" id="password-form-error" role="alert">{passwordFormError}</span>}
                </div>
              </form>
            </>
          ) : profile?.provider === "google" ? (
            <div className="profile-panel__google-note">
              <h2>Cuenta de Google</h2>
              <p>El nombre y el correo de esta cuenta se administran desde Google.</p>
              <p><strong>{profile?.username}</strong><br />{profile?.email}</p>
            </div>
          ) : null}
        </div>
      ) : activeView === "read" ? (
        <div className="profile-panel__view">
          <div className="profile-panel__read-heading">
            <div>
              <h2>Noticias leídas</h2>
              <p>{readNews.total} {readNews.total === 1 ? "noticia" : "noticias"}</p>
            </div>
            <label>
              Periódico
              <select value={newspaper} onChange={changeNewspaper}>
                <option value="">Todos</option>
                {readNews.newspapers.map((paper) => <option key={paper} value={paper}>{paper}</option>)}
              </select>
            </label>
          </div>

          <form className="profile-panel__search" onSubmit={submitSearch}>
            <label htmlFor="read-news-search">Buscar por titular</label>
            <div>
              <input id="read-news-search" type="search" value={searchDraft} onChange={(event) => setSearchDraft(event.target.value)} maxLength={100} placeholder="Nombre de la noticia" />
              <button type="submit">Buscar</button>
            </div>
          </form>

          {isReadLoading ? <p className="profile-panel__loading">Cargando noticias…</p> : readNews.entries.length ? (
            <div className="profile-panel__table-wrap">
              <table className="profile-panel__table">
                <thead><tr><th>Noticia</th><th>Periódico</th><th>Publicada</th><th>Abierta</th></tr></thead>
                <tbody>
                  {readNews.entries.map((entry) => (
                    <tr key={entry.cardId}>
                      <td>{entry.url ? <a href={entry.url} target="_blank" rel="noreferrer">{entry.title}</a> : entry.title}</td>
                      <td>{entry.source}</td>
                      <td>{displayDate(entry.date)}</td>
                      <td>{displayDate(entry.readAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <p className="profile-panel__empty">No hay noticias que coincidan con esta búsqueda.</p>}

          <div className="profile-panel__pagination">
            <button type="button" onClick={() => changePage(Math.max(1, page - 1))} disabled={page <= 1 || isReadLoading}>Anterior</button>
            <span>Página {readNews.totalPages ? page : 0} de {readNews.totalPages}</span>
            <button type="button" onClick={() => changePage(Math.min(readNews.totalPages, page + 1))} disabled={page >= readNews.totalPages || isReadLoading}>Siguiente</button>
          </div>
        </div>
      ) : (
        <div className="profile-panel__view">
          <form className="profile-panel__form profile-panel__suggestion-form" onSubmit={sendSuggestion}>
            <h2>Cuéntanos qué podemos mejorar</h2>
            <p className="profile-panel__suggestion-description">Tus comentarios nos ayudan a mejorar El Quiosco Digital.</p>
            <label htmlFor="suggestion-title">
              Título
              <input
                id="suggestion-title"
                value={suggestion.title}
                onChange={(event) => setSuggestion({ ...suggestion, title: event.target.value })}
                maxLength={120}
                required
              />
            </label>
            <label htmlFor="suggestion-description">
              Descripción
              <textarea
                id="suggestion-description"
                value={suggestion.description}
                onChange={(event) => setSuggestion({ ...suggestion, description: event.target.value })}
                maxLength={3000}
                rows={6}
                required
              />
            </label>
            <div className="profile-panel__form-actions">
              <button type="submit" disabled={isSubmittingSuggestion}>
                {isSubmittingSuggestion ? "Enviando…" : "Enviar sugerencia"}
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
