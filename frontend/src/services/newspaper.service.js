async function loadNews() {
  try {
    const url = "http://localhost:3000/api";

    const res = await fetch(url);
    return await res.json();
  } catch {
    return {
      status: "error",
      message: "No se pudieron cargar las noticias.",
    };
  }
}

async function loadSingleNews(newspaperName) {
  try {
    const url = `http://localhost:3000/api/${newspaperName}`

    const res = await fetch(url);
    return await res.json();
  } catch {
    return {
      status: "error",
      message: "No se pudieron cargar las noticias.",
    };
  }
}

export {
    loadNews,
    loadSingleNews
}