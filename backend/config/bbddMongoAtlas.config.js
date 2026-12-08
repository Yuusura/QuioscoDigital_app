const { MongoClient } = require("mongodb");

const client = new MongoClient(process.env.MONGODB_URI);
let db;

// Conecta con MongoDB y prepara los índices de las colecciones.
async function connectMongo() {
  await client.connect();
  db = client.db(process.env.MONGODB_DB);
  await db.collection("user_saved_news").createIndex(
    { userId: 1, cardId: 1 },
    { unique: true },
  );
  await db.collection("user_read_news").createIndex(
    { userId: 1, cardId: 1 },
    { unique: true },
  );
  await db.collection("user_read_news").createIndex({ userId: 1, readAt: -1 });
  await db.collection("user_suggestions").createIndex({ createdAt: -1 });
  await db.collection("user_suggestions").createIndex({ userId: 1, createdAt: -1 });
  console.log("BBDD MongoAtlas habilitada");
}

// Devuelve la base de datos Mongo ya conectada.
function getDb() {
  if (!db) throw new Error("MongoDB no está conectado");
  return db;
}

module.exports = { connectMongo, getDb };
