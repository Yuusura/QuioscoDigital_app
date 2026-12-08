const {
  markNewsRead,
  getReadNewsStatus,
  getReadNewsPage,
} = require("../models/readNews.model.js");

const availableNewspapers = [
  "ABC",
  "EL DIARIO",
  "EL PAÍS",
  "EL MUNDO",
  "LA VANGUARDIA",
  "20 MINUTOS",
];

// Obtiene el identificador de usuario autenticado o devuelve un error de sesión.
function getUserId(req, res) {
  if (!req.user?.id) {
    res.status(401).json({ error: "AUTH_REQUIRED" });
    return null;
  }
  return String(req.user.id);
}

// Gestiona la interacción del usuario correspondiente.
function handleError(res, error) {
  console.error("Error al consultar noticias leídas:", error.message);
  return res.status(500).json({ error: "No se pudieron cargar las noticias leídas" });
}

// Valida y normaliza los campos permitidos de la noticia.
function normalizeArticle(cardId, article) {
  if (
    typeof cardId !== "string" ||
    !cardId.trim() ||
    cardId.length > 2048 ||
    !article ||
    typeof article !== "object" ||
    Array.isArray(article) ||
    typeof article.title !== "string" ||
    !article.title.trim() ||
    article.title.length > 500 ||
    !availableNewspapers.includes(article.source)
  ) {
    return null;
  }

  let url = "";
  if (article.url) {
    try {
      const parsedUrl = new URL(article.url);
      if (!["http:", "https:"].includes(parsedUrl.protocol)) return null;
      url = parsedUrl.toString();
    } catch {
      return null;
    }
  }

  return {
    cardId: cardId.trim(),
    source: article.source,
    title: article.title.trim(),
    url,
    date: typeof article.date === "string" ? article.date.slice(0, 100) : "",
  };
}

// Valida la noticia y la registra en el historial.
async function markRead(req, res) {
  const userId = getUserId(req, res);
  if (!userId) return;

  const article = normalizeArticle(req.body?.cardId, req.body?.news);
  if (!article) return res.status(400).json({ error: "Los datos de la noticia no son válidos" });

  try {
    await markNewsRead(userId, article);
    return res.status(204).end();
  } catch (error) {
    return handleError(res, error);
  }
}

// Devuelve los identificadores de noticias que figuran como leídas.
async function getReadStatus(req, res) {
  const userId = getUserId(req, res);
  if (!userId) return;

  const cardIds = req.body?.cardIds;
  if (
    !Array.isArray(cardIds) ||
    cardIds.length > 500 ||
    cardIds.some((id) => typeof id !== "string" || !id.trim() || id.length > 2048)
  ) {
    return res.status(400).json({ error: "La lista de noticias no es válida" });
  }

  try {
    const readCardIds = await getReadNewsStatus(userId, [...new Set(cardIds)]);
    return res.json({ readCardIds });
  } catch (error) {
    return handleError(res, error);
  }
}

// Valida filtros y devuelve una página del historial de lectura.
async function listReadNews(req, res) {
  const userId = getUserId(req, res);
  if (!userId) return;

  const page = Number(req.query.page ?? 1);
  const limit = Number(req.query.limit ?? 10);
  const newspaper = typeof req.query.newspaper === "string" ? req.query.newspaper.trim() : "";
  const search = typeof req.query.search === "string" ? req.query.search.trim() : "";

  if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1 || limit > 50) {
    return res.status(400).json({ error: "La página solicitada no es válida" });
  }
  if (newspaper && !availableNewspapers.includes(newspaper)) {
    return res.status(400).json({ error: "El periódico no es válido" });
  }
  if (search.length > 100) {
    return res.status(400).json({ error: "La búsqueda no puede superar 100 caracteres" });
  }

  try {
    const { entries, total } = await getReadNewsPage(userId, {
      page,
      limit,
      newspaper,
      search,
    });
    return res.json({
      entries,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      newspapers: availableNewspapers,
    });
  } catch (error) {
    return handleError(res, error);
  }
}

module.exports = { markRead, getReadStatus, listReadNews };
