const { feedABC } = require("../services/abc.service.js");
const { feedElDiario } = require("../services/elDiario.service.js");
const { feedElMundo } = require("../services/elMundo.service.js");
const { feedElPais } = require("../services/elPais.service.js");
const { feedLaVanguardia } = require("../services/laVanguardia.service.js");
const { feedVeinteMinutos } = require("../services/veinteMinutos.service.js");
const supabase = require("../config/supabaseAdmin.config.js");

const feeds = {
  abc: feedABC,
  "el-diario": feedElDiario,
  "el-mundo": feedElMundo,
  "el-pais": feedElPais,
  "la-vanguardia": feedLaVanguardia,
  "veinte-minutos": feedVeinteMinutos,
};

// Agrega, ordena y devuelve las noticias disponibles de todos los medios.
async function getAllNewspapers(req, res) {
  //Trae las noticias de TODOS los periódicos
  try {
    const results = await Promise.allSettled(
      // Espera a que se carguen todos los feeds (las apis)
      Object.values(feeds).map((feed) => feed()), // Se queda solamente con el "valor" del objeto
    );

    const news = results
      .filter((result) => result.status === "fulfilled") // Solo muestra las noticias que han sido cargadas exitosamente
      .flatMap((result) => result.value) // Unifica todas las noticias en un mismo array
      .filter((item) => new Date(item.date) <= new Date()) // Para que no salgan las noticas con fechas superiores a hoy
      .sort((a, b) => new Date(b.date) - new Date(a.date)); // Ordenar cronológicamente
    let responseNews = news;
    if (req.query.favorites === "true") {
      const { data: favorites, error } = await supabase
        .from("user_favorite_newspapers")
        .select("newspaper_name")
        .eq("user_id", String(req.user.id));
      if (error) throw error;

      const favoriteNames = favorites.map((item) => item.newspaper_name);
      const newspaper = typeof req.query.newspaper === "string" ? req.query.newspaper.trim() : "";
      if (newspaper && !favoriteNames.includes(newspaper)) {
        return res.status(400).json({ error: "El periódico no está en tus favoritos" });
      }
      responseNews = news.filter((item) =>
        favoriteNames.includes(item.source) && (!newspaper || item.source === newspaper),
      );
    }
    const uniqueNews = [...new Map(responseNews.map((item) => [item.cardId, item])).values()];

    return res.json(uniqueNews); // Devuelve noticias únicas ordenadas para la interfaz.
  } catch (error) {
    return res
      .status(500)
      .json({ error: "No se pudieron cargar las noticias" });
  }
}

// Valida el medio solicitado y devuelve sus noticias ordenadas.
async function getSingleNewspaper(req, res) {
  //Trae las noticias de UN SOLO periódico
  const newspaperName = req.params.newspaperName;

  try {
    const feed = feeds[newspaperName];

    if (!feed) {
      return res.status(404).json({ error: "Periódico no encontrado" });
    }

    const news = await feed();
    const visibleNews = news
      .filter((item) => new Date(item.date) <= new Date())
      .sort((a, b) => new Date(b.date) - new Date(a.date));

    return res.json([...new Map(visibleNews.map((item) => [item.cardId, item])).values()]);
  } catch (error) {
    return res
      .status(500)
      .json({ error: "No se pudieron cargar las noticias" });
  }
}

module.exports = {
  getAllNewspapers,
  getSingleNewspaper,
};
