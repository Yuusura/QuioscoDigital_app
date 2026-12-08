import { apiRequest } from "./api.service.js";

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

function loadNews() {
  return requestNews("");
}

async function loadSingleNews(newspaperName) {
  return requestNews(`/${encodeURIComponent(newspaperName)}`);
}

export {
    loadNews,
    loadSingleNews
}
