const Parser = require("rss-parser");
const parser = new Parser();

const url = "https://www.20minutos.es/rss/";

async function feedVeinteMinutos() {
    const feed = await parser.parseURL(url);

    return feed.items.map((item) => ({
        id: item.guid || item.link,
        source: "20 MINUTOS",
        logo: "http://localhost:3000/assets/veinte-minutos-logo-png.png",
        date: item.pubDate ?? "",
        author: item.creator ?? "",
        title: item.title ?? "",
        description: item.contentSnippet ?? "",
        content: item["content:encodedSnippet"] ?? "",
        url: item.link ?? "",
    }));
}


module.exports = { feedVeinteMinutos };