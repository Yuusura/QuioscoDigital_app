const { getDb } = require("../config/bbddMongoAtlas.config.js");

// Obtiene la colección Mongo usada por el modelo.
function getCollection() {
  return getDb().collection("user_saved_news");
}

// Lista las noticias guardadas de un usuario.
async function getSavedNewsByUser(userId) {
  return getCollection()
    .find({ userId })
    .sort({ savedAt: -1 })
    .toArray();
}

// Guarda una noticia sin duplicar la clave usuario-artículo.
async function saveNewsForUser(userId, cardId, news) {
  return getCollection().updateOne(
    { userId, cardId },
    {
      $setOnInsert: {
        userId,
        cardId,
        news,
        savedAt: new Date(),
      },
    },
    { upsert: true },
  );
}

// Elimina una noticia guardada por el usuario.
async function removeNewsForUser(userId, cardId) {
  return getCollection().deleteOne({ userId, cardId });
}

module.exports = {
  getSavedNewsByUser,
  saveNewsForUser,
  removeNewsForUser,
};
