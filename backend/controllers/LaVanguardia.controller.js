const { feedLaVanguardia } = require("../services/laVanguardia.service.js");

async function laVanguardiaAllNews(req, res) {
  try {
    const news = await feedLaVanguardia();
    res.json(news);    
  } catch (error) {
    res.status(500).json({ error: "No se pudo cargar el feed de LA VANGUARDIA" });
  }
}

module.exports = { laVanguardiaAllNews };