const { getDb } = require("../config/bbddMongoAtlas.config.js");

function getCollection() {
  return getDb().collection("user_saved_news");
}

async function getSavedNewsByUser(userId) {
  return getCollection()
    .find({ userId })
    .sort({ savedAt: -1 })
    .toArray();
}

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

async function removeNewsForUser(userId, cardId) {
  return getCollection().deleteOne({ userId, cardId });
}

module.exports = {
  getSavedNewsByUser,
  saveNewsForUser,
  removeNewsForUser,
};
