const Parser = require("rss-parser");
const parser = new Parser();

const url = "https://www.lavanguardia.com/rss/home.xml";

async function feedLaVanguardia() {
    const feed = await parser.parseURL(url);

    console.log(feed.items);

    return feed.items.map((item) => ({
        id: item.guid || item.link,
        source: "LA VANGUARDIA",
        date: item.pubDate ?? "",
        author: item.creator ?? "",
        title: (item.title ?? ""),
        description: item.contentSnippet ?? "",
        content: item["content:encoded"] ?? "",
        url: item.link ?? "",
    })).sort((a, b) => new Date(b.date) - new Date(a.date));
}


module.exports = { feedLaVanguardia };