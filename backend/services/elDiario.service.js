const Parser = require("rss-parser");
const parser = new Parser();

const url = "https://www.eldiario.es/rss/";

async function feedElDiario() {
    const feed = await parser.parseURL(url);

    console.log(feed.items);

    return feed.items.map((item) => ({
        id: item.guid || item.link,
        source: "EL DIARIO",
        date: item.pubDate ?? "",
        author: item.creator ?? "",
        title: item.title ?? "",
        // description: no hay,
        content: item.contentSnippet ?? "",
        url: item.link ?? "",
    })).sort((a, b) => new Date(b.date) - new Date(a.date));
}

module.exports = { feedElDiario };