const Parser = require("rss-parser");
const parser = new Parser();

const url = "https://www.20minutos.es/rss/";

async function feedVeinteMinutos() {
    const feed = await parser.parseURL(url);

    console.log(feed.items);

    return feed.items.map((item) => ({
        id: item.guid || item.link,
        source: "20 MINUTOS",
        date: item.pubDate ?? "",
        author: item.creator ?? "",
        title: item.title ?? "",
        description: item.contentSnippet ?? "",
        content: item["content:encodedSnippet"] ?? "",
        url: item.link ?? "",
    })).sort((a, b) => new Date(b.date) - new Date(a.date));
}


module.exports = { feedVeinteMinutos };