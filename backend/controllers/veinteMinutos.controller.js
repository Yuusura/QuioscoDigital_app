const { feedVeinteMinutos } = require("../services/veinteMinutos.service.js");

async function veinteMinutosAllNews(req, res) {
  try {
    const news = await feedVeinteMinutos();
    res.json(news);    
  } catch (error) {
    res.status(500).json({ error: "No se pudo cargar el feed de 20 MINUTOS" });
  }
}

module.exports = { veinteMinutosAllNews };