const express = require('express');
const app = express()
const port = 3000
require("dotenv").config();

const supabaseRouter = require("./routes/bbddSupabase.route.js");
const { connectMongo } = require("./config/bbddMongoAtlas.config.js");
const mongoRouter = require("./routes/bbddMongoAtlas.route.js");

// const elPaisRouter = require("./routes/elPais.route.js");
// const elMundoRouter = require("./routes/elMundo.route.js");
// const elDiarioRouter = require("./routes/elDiario.route.js");
// const abcRouter = require("./routes/abc.route.js");
// const laVanguardiaRouter = require("./routes/laVanguardia.route.js");
// const veinteMinutosRouter = require("./routes/veinteMinutos.route.js");
const allNewspaperRouter = require("./routes/allNewspaper.route.js");

app.use(express.json());
app.use("/api/", allNewspaperRouter);
// app.use("/api/el-pais", allNewspaperRouter);
// app.use("/api/el-mundo", allNewspaperRouter);
// app.use("/api/el-diario", allNewspaperRouter);
// app.use("/api/abc", allNewspaperRouter);
app.use("/api/la-vanguardia", allNewspaperRouter);
// app.use("/api/veinte-minutos", allNewspaperRouter);


connectMongo()
  .then(() => {
    app.listen(port, () => {
      console.log(`APP disponible en http://localhost:${port}`);
    });
  })
  .catch((error) => {
    console.error("No se pudo conectar con MongoDB Atlas:", error.message);
  });
