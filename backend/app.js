const express = require('express');
const app = express()
const port = 3000
require("dotenv").config();

const supabaseRouter = require("./routes/bbddSupabase.route.js");
const { connectMongo } = require("./config/bbddMongoAtlas.config.js");
const mongoRouter = require("./routes/bbddMongoAtlas.route.js");

const elPaisRouter = require("./routes/elPais.route.js");
const elMundoRouter = require("./routes/elMundo.route.js");
const elDiarioRouter = require("./routes/elDiario.route.js");
const abcRouter = require("./routes/abc.route.js");
const laVanguardiaRouter = require("./routes/laVanguardia.route.js");
const veinteMinutosRouter = require("./routes/veinteMinutos.route.js");

app.use(express.json());
app.use("/api/mongo", mongoRouter);
app.use("/api/supabase", supabaseRouter);
app.use("/api/el-pais", elPaisRouter);
app.use("/api/el-mundo", elMundoRouter);
app.use("/api/el-diario", elDiarioRouter);
app.use("/api/abc", abcRouter);
app.use("/api/la-vanguardia", laVanguardiaRouter);
app.use("/api/veinte-minutos", veinteMinutosRouter);


connectMongo()
  .then(() => {
    app.listen(port, () => {
      console.log(`APP disponible en http://localhost:${port}`);
    });
  })
  .catch((error) => {
    console.error("No se pudo conectar con MongoDB Atlas:", error.message);
  });
