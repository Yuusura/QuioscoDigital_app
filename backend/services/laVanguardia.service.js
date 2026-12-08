const Parser = require("rss-parser");
const { feedFormated } = require("./newsContent.service.js");
const parser = new Parser({
  customFields: {
    item: [["media:content", "media:content", { keepArray: true }]],
  },
});

const url = "https://www.lavanguardia.com/rss/home.xml";

// Obtiene el feed RSS del medio y adapta cada elemento al formato común.
async function feedLaVanguardia() {
  const feed = await parser.parseURL(url); // Traducción de XML a JSON
  return feed.items.map((item) =>
    feedFormated(item, {
      source: "LA VANGUARDIA",
      logo: `${process.env.BACKEND_PUBLIC_URL}/assets/la-vanguardia-logo-png-transparent.png`,
    }),
  );
}

module.exports = { feedLaVanguardia };
