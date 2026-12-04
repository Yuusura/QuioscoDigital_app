const Parser = require("rss-parser");
const { getNewsContent } = require("./newsContent.service.js");
const parser = new Parser();

const url = "https://www.20minutos.es/rss/";

async function feedVeinteMinutos() {
    const feed = await parser.parseURL(url);

    return feed.items.map((item) => ({
        id: item.guid || item.link,
        source: "20 MINUTOS",
        logo: "http://localhost:3000/assets/veinte-minutos-logo-png-transparent.png",
        date: item.pubDate ?? "",
        author: item.creator ?? "",
        title: item.title ?? "",
        description: item.contentSnippet ?? "",
        content: getNewsContent(item),
        url: item.link ?? "",
    }));
}


module.exports = { feedVeinteMinutos };
