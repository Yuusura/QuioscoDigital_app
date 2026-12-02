const { feedABC } = require("../services/abc.service.js");
const { feedElDiario } = require("../services/elDiario.service.js");
const { feedElMundo } = require("../services/elMundo.service.js");
const { feedElPais } = require("../services/elPais.service.js");
const { feedLaVanguardia } = require("../services/laVanguardia.service.js");
const { feedVeinteMinutos } = require("../services/veinteMinutos.service.js");

const feeds = [
  feedABC,
  feedElDiario,
  feedElMundo,
  feedElPais,
  feedLaVanguardia,
  feedVeinteMinutos
]

async function allNewspapersNews(req, res) {
  const params = req.baseUrl.split("/") //"baseUrl" sirve para ver la ruta
  const newspaperName = params[params.length - 1]
  try {
    const results = await Promise.allSettled( //Espera a que terminen todas y devuelve igualmente el resultado aunque alguna haya fallado
      feeds.map(feed => feed())
    )
    const news = results
      .filter(result => result.status === "fulfilled") //Descarta las que han fallado
      .flatMap(result => result.value) //Unifica todas las noticias en un mismo array
      .sort((a, b) => new Date(b.date) - new Date(a.date)) //Ordenar cronológicamente
    res.json(news) //Para poder ser usado en el frontend
  } catch (error) {
    res.status(500).json({ error: "No se pudieron cargar las noticias" });
  }
}

module.exports = { allNewspapersNews };