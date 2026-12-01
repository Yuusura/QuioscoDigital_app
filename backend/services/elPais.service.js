const Parser = require("rss-parser");
const parser = new Parser();

const url = "https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/section/ultimas-noticias/portada";

async function feedElPais() {
    const feed = await parser.parseURL(url);

    console.log(feed.items[1]);

    return feed.items.map((item) => ({
        id: item.guid || item.link,
        source: "EL PAÍS",
        date: item.pubDate ?? "",
        author: item.creator ?? "",
        title: item.title ?? "",
        description: item.contentSnippet ?? "",
        content: item["content:encodedSnippet"] ?? "",
        url: item.link ?? "",
    })).sort((a, b) => new Date(b.date) - new Date(a.date));
}

module.exports = { feedElPais };