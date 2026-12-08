import { apiRequest } from "./api.service.js";

// Solicita noticias al backend y convierte fallos en estado de error.
async function requestNews(path) {
  try {
    return await apiRequest(`/api${path}`);
  } catch {
    return {
      status: "error",
      message: "No se pudieron cargar las noticias.",
    };
  }
}

// Carga la portada general o las noticias favoritas desde la API.
function loadNews({ favoriteOnly = false, newspaper = "" } = {}) {
  const params = new URLSearchParams();
  if (favoriteOnly) params.set("favorites", "true");
  if (newspaper) params.set("newspaper", newspaper);
  const query = params.size ? `?${params}` : "";
  return requestNews(`/${query}`);
}

// Carga las noticias de un periódico desde la API.
async function loadSingleNews(newspaperName) {
  return requestNews(`/${encodeURIComponent(newspaperName)}`);
}

export {
    loadNews,
    loadSingleNews
}
