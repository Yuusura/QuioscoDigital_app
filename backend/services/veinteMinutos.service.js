const Parser = require("rss-parser");
const { feedFormated } = require("./newsContent.service.js");
const parser = new Parser({
  customFields: {
    item: [["media:content", "media:content", { keepArray: true }]],
  },
});

const url = "https://www.20minutos.es/rss/";

// Obtiene el feed RSS del medio y adapta cada elemento al formato común.
async function feedVeinteMinutos() {
    const feed = await parser.parseURL(url);

  return feed.items.map((item) =>
    feedFormated(item, {
      source: "20 MINUTOS",
      logo: `${process.env.BACKEND_PUBLIC_URL}/assets/veinte-minutos-logo-png-transparent.png`,
    }),
  );
}


module.exports = { feedVeinteMinutos };
