const { MongoClient } = require("mongodb");

const client = new MongoClient(process.env.MONGODB_URI);
let db;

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
  console.log("BBDD MongoAtlas habilitada");
}

function getDb() {
  if (!db) throw new Error("MongoDB no está conectado");
  return db;
}

module.exports = { connectMongo, getDb };
