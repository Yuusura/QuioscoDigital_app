const { feedElPais } = require("../services/elPais.service.js");

async function elPaisAllNews(req, res) {
  try {
    const news = await feedElPais();
    res.json(news);    
  } catch (error) {
    res.status(500).json({ error: "No se pudo cargar el feed de EL PAÍS" });
  }
}

module.exports = { elPaisAllNews };