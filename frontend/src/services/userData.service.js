import { apiRequest } from "./api.service.js";

export function getUserState() {
  return apiRequest("/api/me/state");
}

export function getTheme() {
  return apiRequest("/api/me/theme", { redirectOnUnauthorized: false });
}

export function saveTheme(theme) {
  return apiRequest("/api/me/theme", {
    method: "PUT",
    body: JSON.stringify({ theme }),
    redirectOnUnauthorized: false,
  });
}

export function toggleFavoriteNewspaper(newspaperName) {
  return apiRequest("/api/me/favorites/toggle", {
    method: "POST",
    body: JSON.stringify({ newspaperName }),
  });
}

export function saveNews(cardId, news) {
  return apiRequest("/api/me/saved-news", {
    method: "POST",
    body: JSON.stringify({ cardId, news }),
  });
}

export function removeSavedNews(cardId) {
  return apiRequest("/api/me/saved-news", {
    method: "DELETE",
    body: JSON.stringify({ cardId }),
  });
}

export function markNewsAsRead(cardId, news) {
  return apiRequest("/api/me/read-news", {
    method: "POST",
    body: JSON.stringify({ cardId, news }),
  });
}

export function getReadNewsStatus(cardIds) {
  return apiRequest("/api/me/read-news/status", {
    method: "POST",
    body: JSON.stringify({ cardIds }),
  });
}

export function getReadNews({ page = 1, limit = 10, newspaper = "", search = "" } = {}) {
  const params = new URLSearchParams({ page, limit });
  if (newspaper) params.set("newspaper", newspaper);
  if (search) params.set("search", search);
  return apiRequest(`/api/me/read-news?${params}`);
}

export function getProfile() {
  return apiRequest("/api/me/profile");
}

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

export function updateProfile(profile) {
  return sendProfileMutation("/api/me/profile", profile);
}

export function changePassword(passwords) {
  return sendProfileMutation("/api/me/profile/password", passwords);
}
