const Parser = require("rss-parser");
const parser = new Parser();

const url = "https://www.eldiario.es/rss/";

async function feedElDiario() {
    const feed = await parser.parseURL(url);

    return feed.items.map((item) => ({
        id: item.guid || item.link,
        source: "EL DIARIO",
        logo: "http://localhost:3000/assets/el-diario-logo-png.png",
        date: item.pubDate ?? "",
        author: item.creator ?? "",
        title: item.title ?? "",
        // description: no hay,
        content: item.contentSnippet ?? "",
        url: item.link ?? "",
    }));
}

module.exports = { feedElDiario };