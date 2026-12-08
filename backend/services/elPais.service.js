const Parser = require("rss-parser");
const { feedFormated } = require("./newsContent.service.js");

const parser = new Parser({
  customFields: {
    item: [["media:content", "media:content", { keepArray: true }]],
  },
});

const url =
  "https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/section/ultimas-noticias/portada";

// Obtiene el feed RSS del medio y adapta cada elemento al formato común.
async function feedElPais() {
  const feed = await parser.parseURL(url);

  return feed.items.map((item) =>
    feedFormated(item, {
      source: "EL PAÍS",
      logo: `${process.env.BACKEND_PUBLIC_URL}/assets/el-pais-logo-png-transparent.png`,
    }),
  );
}

module.exports = { feedElPais };
