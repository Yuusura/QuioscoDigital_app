const supabase = require("../config/supabaseAdmin.config.js");
const {
  getSavedNewsByUser,
  saveNewsForUser,
  removeNewsForUser,
} = require("../models/userSavedNews.model.js");
const { createUserSuggestion } = require("../models/userSuggestion.model.js");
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
  const userId = req.user?.id;

  if (!userId) {
    res.status(401).json({ error: "AUTH_REQUIRED" });
    return null;
  }

  return String(userId);
}

// Registra el error de persistencia y responde con un error HTTP.
function handleUserDataError(res, error) {
  console.error("Error al consultar o guardar datos del usuario:", error.message);
  return res.status(500).json({ error: "No se pudieron cargar o guardar los datos" });
}

// Carga desde las bases de datos el estado persistido de la cuenta.
async function getUserState(req, res) {
  const userId = getUserId(req, res);
  if (!userId) return;

  try {
    const [preferences, favorites, savedNews] = await Promise.all([
      supabase
        .from("user_preferences")
        .select("theme")
        .eq("user_id", userId)
        .maybeSingle(),
      supabase
        .from("user_favorite_newspapers")
        .select("newspaper_name")
        .eq("user_id", userId)
        .order("created_at", { ascending: true }),
      getSavedNewsByUser(userId),
    ]);

    const error = preferences.error || favorites.error;
    if (error) return handleUserDataError(res, error);

    return res.json({
      theme: preferences.data?.theme ?? "light",
      favoriteNewspapers: favorites.data.map((item) => item.newspaper_name),
      savedNews: savedNews.map((item) => ({
        cardId: item.cardId,
        news: { ...item.news, cardId: item.cardId },
        savedAt: item.savedAt,
      })),
    });
  } catch (error) {
    return handleUserDataError(res, error);
  }
}

// Consulta el tema guardado para la cuenta.
async function getTheme(req, res) {
  const userId = getUserId(req, res);
  if (!userId) return;

  try {
    const { data, error } = await supabase
      .from("user_preferences")
      .select("theme")
      .eq("user_id", userId)
      .maybeSingle();

    if (error) return handleUserDataError(res, error);
    return res.json({ theme: data?.theme ?? "light" });
  } catch (error) {
    return handleUserDataError(res, error);
  }
}

// Valida y persiste el tema seleccionado.
async function setTheme(req, res) {
  const userId = getUserId(req, res);
  if (!userId) return;

  const theme = req.body?.theme;
  if (theme !== "light" && theme !== "dark") {
    return res.status(400).json({ error: "El tema debe ser light o dark" });
  }

  try {
    const { error } = await supabase
      .from("user_preferences")
      .upsert({ user_id: userId, theme, updated_at: new Date().toISOString() });

    if (error) return handleUserDataError(res, error);
    return res.json({ theme });
  } catch (error) {
    return handleUserDataError(res, error);
  }
}

// Valida y alterna la pertenencia del medio a favoritos.
async function toggleFavoriteNewspaper(req, res) {
  const userId = getUserId(req, res);
  if (!userId) return;

  const rawNewspaperName = req.body?.newspaperName;
  const newspaperName =
    typeof rawNewspaperName === "string" ? rawNewspaperName.trim() : "";
  if (!availableNewspapers.includes(newspaperName)) {
    return res.status(400).json({ error: "El periódico no es válido" });
  }

  try {
    const { data: existingFavorite, error: lookupError } = await supabase
      .from("user_favorite_newspapers")
      .select("newspaper_name")
      .eq("user_id", userId)
      .eq("newspaper_name", newspaperName)
      .maybeSingle();

    if (lookupError) return handleUserDataError(res, lookupError);

    if (existingFavorite) {
      const { error } = await supabase
        .from("user_favorite_newspapers")
        .delete()
        .eq("user_id", userId)
        .eq("newspaper_name", newspaperName);

      if (error) return handleUserDataError(res, error);
    } else {
      const { error } = await supabase
        .from("user_favorite_newspapers")
        .insert({ user_id: userId, newspaper_name: newspaperName });

      if (error && error.code !== "23505") return handleUserDataError(res, error);
    }

    const { data: favorites, error } = await supabase
      .from("user_favorite_newspapers")
      .select("newspaper_name")
      .eq("user_id", userId)
      .order("created_at", { ascending: true });

    if (error) return handleUserDataError(res, error);
    return res.json({ favoriteNewspapers: favorites.map((item) => item.newspaper_name) });
  } catch (error) {
    return handleUserDataError(res, error);
  }
}

// Valida y persiste una noticia en la lista de lectura.
async function saveNews(req, res) {
  const userId = getUserId(req, res);
  if (!userId) return;

  const { cardId, news } = req.body ?? {};
  if (
    typeof cardId !== "string" ||
    !cardId.trim() ||
    !news ||
    typeof news !== "object" ||
    Array.isArray(news)
  ) {
    return res.status(400).json({ error: "Los datos de la noticia no son válidos" });
  }

  try {
    await saveNewsForUser(userId, cardId, news);
    return res.status(204).end();
  } catch (error) {
    return handleUserDataError(res, error);
  }
}

// Elimina de la lista del usuario la noticia indicada.
async function removeSavedNews(req, res) {
  const userId = getUserId(req, res);
  if (!userId) return;

  const cardId = req.body?.cardId;
  if (typeof cardId !== "string" || !cardId.trim()) {
    return res.status(400).json({ error: "Falta el identificador de la noticia" });
  }

  try {
    await removeNewsForUser(userId, cardId);
    return res.status(204).end();
  } catch (error) {
    return handleUserDataError(res, error);
  }
}

// Valida y guarda una sugerencia enviada por el usuario autenticado.
async function submitSuggestion(req, res) {
  const userId = getUserId(req, res);
  if (!userId) return;

  const title = typeof req.body?.title === "string" ? req.body.title.trim() : "";
  const description = typeof req.body?.description === "string" ? req.body.description.trim() : "";

  if (!title || title.length > 120) {
    return res.status(400).json({ error: "El título debe tener entre 1 y 120 caracteres" });
  }
  if (!description || description.length > 3000) {
    return res.status(400).json({ error: "La descripción debe tener entre 1 y 3000 caracteres" });
  }

  try {
    await createUserSuggestion({
      userId,
      username: String(req.user.username ?? req.user.name ?? ""),
      email: String(req.user.email ?? ""),
      provider: req.user.provider === "google" ? "google" : "local",
      title,
      description,
      createdAt: new Date(),
    });
    return res.status(201).json({ message: "Hemos recibido tu sugerencia" });
  } catch (error) {
    console.error("Error al guardar la sugerencia del usuario:", error.message);
    return res.status(500).json({ error: "No se pudo enviar la sugerencia" });
  }
}

module.exports = {
  getUserState,
  getTheme,
  setTheme,
  toggleFavoriteNewspaper,
  saveNews,
  removeSavedNews,
  submitSuggestion,
};
