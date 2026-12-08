const backendUrl = import.meta.env.VITE_BACKEND_URL?.replace(/\/$/, "");

export async function apiRequest(path, options = {}) {
  if (!backendUrl) {
    throw new Error("Falta configurar VITE_BACKEND_URL");
  }

  const { redirectOnUnauthorized = true, ...fetchOptions } = options;
  const headers = new Headers(fetchOptions.headers);
  if (fetchOptions.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${backendUrl}${path}`, {
    ...fetchOptions,
    headers,
    credentials: "include",
  });

  if (response.status === 401) {
    const body = await response.json().catch(() => null);

    if (redirectOnUnauthorized && window.location.pathname !== "/login") {
      window.location.assign("/login");
    }

    const error = new Error(body?.error || "AUTH_REQUIRED");
    error.status = 401;
    throw error;
  }

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.error || `Error HTTP ${response.status}`);
  }

  if (response.status === 204) return null;
  return response.json();
}
