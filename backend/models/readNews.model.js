const { getDb } = require("../config/bbddMongoAtlas.config.js");

// Obtiene la colección Mongo usada por el modelo.
function getCollection() {
  return getDb().collection("user_read_news");
}

// Registra una noticia leída sin duplicar su entrada.
async function markNewsRead(userId, article) {
  return getCollection().updateOne(
    { userId, cardId: article.cardId },
    {
      $setOnInsert: {
        ...article,
        userId,
        readAt: new Date(),
      },
    },
    { upsert: true },
  );
}

// Busca qué identificadores de la lista ya fueron leídos.
async function getReadNewsStatus(userId, cardIds) {
  const entries = await getCollection()
    .find(
      { userId, cardId: { $in: cardIds } },
      { projection: { _id: 0, cardId: 1 } },
    )
    .toArray();

  return entries.map((entry) => entry.cardId);
}

// Obtiene una página del historial y el total de coincidencias.
async function getReadNewsPage(userId, { page, limit, newspaper, search }) {
  const filter = { userId };

  if (newspaper) filter.source = newspaper;
  if (search) {
    const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.title = { $regex: escapedSearch, $options: "i" };
  }

  const [entries, total] = await Promise.all([
    getCollection()
      .find(filter, {
        projection: {
          _id: 0,
          cardId: 1,
          source: 1,
          title: 1,
          url: 1,
          date: 1,
          readAt: 1,
        },
      })
      .sort({ readAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .toArray(),
    getCollection().countDocuments(filter),
  ]);

  return { entries, total };
}

module.exports = {
  markNewsRead,
  getReadNewsStatus,
  getReadNewsPage,
};
