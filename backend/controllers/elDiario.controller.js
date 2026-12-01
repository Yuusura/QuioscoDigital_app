const { feedElDiario } = require("../services/elDiario.service.js");

async function elDiarioAllNews(req, res) {
  try {
    const news = await feedElDiario();
    res.json(news);    
  } catch (error) {
    res.status(500).json({ error: "No se pudo cargar el feed de EL DIARIO" });
  }
}

module.exports = { elDiarioAllNews };