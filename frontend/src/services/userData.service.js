import { apiRequest } from "./api.service.js";

// Carga desde las bases de datos el estado persistido de la cuenta.
export function getUserState() {
  return apiRequest("/api/me/state");
}

// Consulta el tema guardado para la cuenta.
export function getTheme() {
  return apiRequest("/api/me/theme", { redirectOnUnauthorized: false });
}

// Guarda en el backend la preferencia de tema.
export function saveTheme(theme) {
  return apiRequest("/api/me/theme", {
    method: "PUT",
    body: JSON.stringify({ theme }),
    redirectOnUnauthorized: false,
  });
}

// Valida y alterna la pertenencia del medio a favoritos.
export function toggleFavoriteNewspaper(newspaperName) {
  return apiRequest("/api/me/favorites/toggle", {
    method: "POST",
    body: JSON.stringify({ newspaperName }),
  });
}

// Valida y persiste una noticia en la lista de lectura.
export function saveNews(cardId, news) {
  return apiRequest("/api/me/saved-news", {
    method: "POST",
    body: JSON.stringify({ cardId, news }),
  });
}

// Elimina de la lista del usuario la noticia indicada.
export function removeSavedNews(cardId) {
  return apiRequest("/api/me/saved-news", {
    method: "DELETE",
    body: JSON.stringify({ cardId }),
  });
}

// Registra una noticia como leída en el backend.
export function markNewsAsRead(cardId, news) {
  return apiRequest("/api/me/read-news", {
    method: "POST",
    body: JSON.stringify({ cardId, news }),
  });
}

// Busca qué identificadores de la lista ya fueron leídos.
export function getReadNewsStatus(cardIds) {
  return apiRequest("/api/me/read-news/status", {
    method: "POST",
    body: JSON.stringify({ cardIds }),
  });
}

// Solicita una página del historial de lectura con sus filtros.
export function getReadNews({ page = 1, limit = 10, newspaper = "", search = "" } = {}) {
  const params = new URLSearchParams({ page, limit });
  if (newspaper) params.set("newspaper", newspaper);
  if (search) params.set("search", search);
  return apiRequest(`/api/me/read-news?${params}`);
}

// Obtiene los datos del perfil desde la API.
export function getProfile() {
  return apiRequest("/api/me/profile");
}

// Envía una actualización de perfil autenticada.
function sendProfileMutation(path, body) {
  return apiRequest(path, {
    method: "PUT",
    body: JSON.stringify(body),
    redirectOnUnauthorized: false,
  }).catch((error) => {
    if (
      error.status === 401 &&
      ["AUTH_REQUIRED", "INVALID_SESSION"].includes(error.message) &&
      window.location.pathname !== "/login"
    ) {
      window.location.assign("/login");
    }
    throw error;
  });
}

// Actualiza los datos del perfil mediante la API.
export function updateProfile(profile) {
  return sendProfileMutation("/api/me/profile", profile);
}

// Solicita al servidor cambiar la contraseña.
export function changePassword(passwords) {
  return sendProfileMutation("/api/me/profile/password", passwords);
}

// Envía una sugerencia a la API para guardarla en MongoDB.
export function submitSuggestion({ title, description }) {
  return apiRequest("/api/me/suggestions", {
    method: "POST",
    body: JSON.stringify({ title, description }),
  });
}
