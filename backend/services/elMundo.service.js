const Parser = require("rss-parser");
const { getNewsContent } = require("./newsContent.service.js");
const parser = new Parser();

const url = "https://www.elmundo.es/rss/googlenews/portada.xml";

async function feedElMundo() {
    const feed = await parser.parseURL(url);

    return feed.items.map((item) => ({
        id: item.guid || item.link,
        source: "EL MUNDO",
        logo: "http://localhost:3000/assets/el-mundo-logo-png-transparent.png",
        date: item.pubDate ?? "",
        author: item.creator ?? "",
        title: item.title ?? "",
        description: item.contentSnippet ?? "",
        content: getNewsContent(item),
        url: item.link ?? "",
    }));
}

module.exports = { feedElMundo };
