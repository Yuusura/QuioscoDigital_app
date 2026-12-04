const Parser = require("rss-parser");
const { getNewsContent } = require("./newsContent.service.js");
const parser = new Parser();

const url = "https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/section/ultimas-noticias/portada";

async function feedElPais() {
    const feed = await parser.parseURL(url);

    return feed.items.map((item) => ({
        id: item.guid || item.link,
        source: "EL PAÍS",
        logo: "http://localhost:3000/assets/el-pais-logo-png-transparent.png",
        date: item.pubDate ?? "",
        author: item.creator ?? "",
        title: item.title ?? "",
        description: item.contentSnippet ?? "",
        content: getNewsContent(item),
        url: item.link ?? "",
    }));
}

module.exports = { feedElPais };
