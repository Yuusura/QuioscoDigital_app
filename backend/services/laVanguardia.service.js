const Parser = require("rss-parser");
const { getNewsContent } = require("./newsContent.service.js");
const parser = new Parser();

const url = "https://www.lavanguardia.com/rss/home.xml";

function removeReadMoreLink(content) {
    return content
        .replace(/<a\b[^>]*>(?:(?!<\/a>)[\s\S])*?Seguir leyendo\.\.\.(?:(?!<\/a>)[\s\S])*?<\/a>/gi, "")
        .replace(/<p>\s*<\/p>\s*$/i, "")
        .replace(/Seguir leyendo\.\.\.\s*$/i, "");
}

async function feedLaVanguardia() {
    const feed = await parser.parseURL(url);

    return feed.items.map((item) => ({
        id: item.guid || item.link,
        source: "LA VANGUARDIA",
        logo: "http://localhost:3000/assets/la-vanguardia-logo-png-transparent.png",
        date: item.pubDate ?? "",
        author: item.creator ?? "",
        title: (item.title ?? ""),
        description: item.contentSnippet ?? "",
        content: removeReadMoreLink(getNewsContent(item)),
        url: item.link ?? "",
    }));
}


module.exports = { feedLaVanguardia };
