const { getDb } = require("../config/bbddMongoAtlas.config.js");

// Guarda una sugerencia asociada a la cuenta autenticada.
async function createUserSuggestion(suggestion) {
  return getDb().collection("user_suggestions").insertOne(suggestion);
}

module.exports = { createUserSuggestion };
