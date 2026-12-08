const Parser = require("rss-parser");
const { feedFormated } = require("./newsContent.service.js");
const parser = new Parser({
  customFields: {
    item: [["media:content", "media:content", { keepArray: true }]],
  },
});

const url = "https://www.abc.es/rss/2.0/portada/";

// Obtiene el feed RSS del medio y adapta cada elemento al formato común.
async function feedABC() {
  const feed = await parser.parseURL(url);

  return feed.items.map((item) =>
    feedFormated(item, {
      source: "ABC",
      logo: `${process.env.BACKEND_PUBLIC_URL}/assets/abc-logo-png-transparent.png`,
    }),
  );
}

module.exports = { feedABC };
