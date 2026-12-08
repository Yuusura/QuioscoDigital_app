const express = require("express");
const app = express();
require("dotenv").config();
const port = process.env.PORT || 3000;
const cors = require("cors");
const cookieParser = require("cookie-parser");
const frontendUrl = process.env.FRONTEND_URL;

if (!frontendUrl) {
  throw new Error("Falta FRONTEND_URL en el .env del backend");
}

const passport = require("passport");
require("./google/google.auth.js");

const { connectMongo } = require("./config/bbddMongoAtlas.config.js");
const path = require("node:path");

const newspapersRouter = require("./routes/allNewspaper.route.js");
const authRouter = require("./routes/auth.route.js");
const userDataRouter = require("./routes/userData.route.js");

app.use(cookieParser());
app.use(express.json());

app.use(cors({ origin: frontendUrl, credentials: true }));
app.use("/assets", express.static(path.join(__dirname, "assets"))); //logo
let mongoConnection;

// Establece una conexión compartida con Mongo antes de atender peticiones.
function ensureMongoConnected() {
  if (!mongoConnection) {
    mongoConnection = connectMongo().catch((error) => {
      mongoConnection = null;
      throw error;
    });
  }
  return mongoConnection;
}

app.use((req, res, next) => {
  ensureMongoConnected().then(() => next()).catch(next);
});

app.use("/api/me", userDataRouter);
app.use("/api/", newspapersRouter);
app.use(passport.initialize());
app.use("/auth/", authRouter);

if (require.main === module) {
  ensureMongoConnected()
    .then(() => {
      app.listen(port, () => {
        console.log(`APP disponible en el puerto ${port}`);
      });
    })
    .catch((error) => {
      console.error("No se pudo conectar con MongoDB Atlas:", error.message);
    });
}

module.exports = app;
