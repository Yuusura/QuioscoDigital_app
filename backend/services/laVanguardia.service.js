const Parser = require("rss-parser");
const parser = new Parser();

const url = "https://www.lavanguardia.com/rss/home.xml";

async function feedLaVanguardia() {
    const feed = await parser.parseURL(url);

    return feed.items.map((item) => ({
        id: item.guid || item.link,
        source: "LA VANGUARDIA",
        logo: "http://localhost:3000/assets/la-vanguardia-logo-png.png",
        date: item.pubDate ?? "",
        author: item.creator ?? "",
        title: (item.title ?? ""),
        description: item.contentSnippet ?? "",
        content: item["content:encoded"] ?? "",
        url: item.link ?? "",
    }));
}


module.exports = { feedLaVanguardia };