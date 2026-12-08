const Parser = require("rss-parser");
const { feedFormated } = require("./newsContent.service.js");
const parser = new Parser({
  customFields: {
    item: [["media:content", "media:content", { keepArray: true }]],
  },
});

const url = "https://www.eldiario.es/rss/";

// Obtiene el feed RSS del medio y adapta cada elemento al formato común.
async function feedElDiario() {
  const feed = await parser.parseURL(url);

  return feed.items.map((item) =>
    feedFormated(item, {
      source: "EL DIARIO",
      logo: `${process.env.BACKEND_PUBLIC_URL}/assets/el-diario-logo-png-transparent.png`,
    }),
  );
}

module.exports = { feedElDiario };
