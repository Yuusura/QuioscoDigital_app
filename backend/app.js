const express = require("express");
const app = express();
const port = 3000;
require("dotenv").config();
const cors = require("cors");

const supabaseRouter = require("./routes/bbddSupabase.route.js");
const { connectMongo } = require("./config/bbddMongoAtlas.config.js");
const mongoRouter = require("./routes/bbddMongoAtlas.route.js");
const path = require("node:path");

const NewspapersRouter = require("./routes/allNewspaper.route.js");

app.use(express.json());
app.use(cors({ origin: "http://localhost:5173" })); //Solucionar error CORS (comunicación API front-back)
app.use("/assets", express.static(path.join(__dirname, "assets"))); //logo
app.use("/api/", NewspapersRouter);


connectMongo()
  .then(() => {
    app.listen(port, () => {
      console.log(`APP disponible en http://localhost:${port}`);
    });
  })
  .catch((error) => {
    console.error("No se pudo conectar con MongoDB Atlas:", error.message);
  });
