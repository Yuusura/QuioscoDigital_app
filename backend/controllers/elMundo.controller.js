const { feedElMundo } = require("../services/elMundo.service.js");

async function elMundoAllNews(req, res) {
  try {
    const news = await feedElMundo();
    res.json(news);    
  } catch (error) {
    res.status(500).json({ error: "No se pudo cargar el feed de EL MUNDO" });
  }
}

module.exports = { elMundoAllNews };