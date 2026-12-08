const Parser = require("rss-parser");
const { feedFormated } = require("./newsContent.service.js");
const parser = new Parser({
  customFields: {
    item: [["media:content", "media:content", { keepArray: true }]],
  },
});

const url = "https://www.elmundo.es/rss/googlenews/portada.xml";

// Obtiene el feed RSS del medio y adapta cada elemento al formato común.
async function feedElMundo() {
    const feed = await parser.parseURL(url);

  return feed.items.map((item) =>
    feedFormated(item, {
      source: "EL MUNDO",
      logo: `${process.env.BACKEND_PUBLIC_URL}/assets/el-mundo-logo-png-transparent.png`,
    }),
  );
}

module.exports = { feedElMundo };
