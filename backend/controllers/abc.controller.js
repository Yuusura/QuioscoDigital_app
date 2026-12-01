const { feedABC } = require("../services/abc.service.js");

async function abcAllNews(req, res) {
  try {
    const news = await feedABC();
    res.json(news);    
  } catch (error) {
    res.status(500).json({ error: "No se pudo cargar el feed de ABC" });
  }
}

module.exports = { abcAllNews };