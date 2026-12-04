const Parser = require("rss-parser");
const { getNewsContent } = require("./newsContent.service.js");
const parser = new Parser();

const url = "https://www.abc.es/rss/2.0/portada/";

async function feedABC() {
  const feed = await parser.parseURL(url);

  return feed.items.map((item) => ({
    id: item.guid || item.link,
    source: "ABC",
    logo: "http://localhost:3000/assets/abc-logo-png-transparent.png",
    date: item.pubDate ?? "",
    author: item.creator ?? "",
    title: item.title ?? "",
    // description: no hay,
    content: getNewsContent(item),
    url: item.link ?? "",
  }));
}

module.exports = { feedABC };
