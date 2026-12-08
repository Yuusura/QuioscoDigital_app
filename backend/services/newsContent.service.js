function getNewsContent(item) {
  // Limpia y da formato al "cuerpo" de las noticias
  const source =
    item["content:encoded"] || item.content || item.contentSnippet || "";
  const content = String(source)
    .replace(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/, "$1")
    .trim();

  if (/<\/?[a-z][^>]*>/i.test(content)) return content;

  return content
    .split(/\n\s*\n/)
    .filter(Boolean)
    .map((paragraph) => {
      const escaped = paragraph
        .trim()
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/\n/g, "<br>");

      return `<p>${escaped}</p>`;
    })
    .join("");
}

function removeSeguirLeyendoLink(content) {
  // Eliminar el enlace "Seguir leyendo..." que traen algunos periódicos
  return content
    .replace(
      /<a\b[^>]*>(?:(?!<\/a>)[\s\S])*?Seguir leyendo(?:\s*(?:\.{2,}|…))?(?:(?!<\/a>)[\s\S])*?<\/a>/gi,
      "",
    )
    .replace(/Seguir leyendo(?:\s*(?:\.{2,}|…))?\s*(?=<\/p>\s*$|$)/i, "")
    .replace(/<p>\s*<\/p>\s*$/i, "")
    .trim();
}

function feedFormated(item, { source, logo }) {
  return {
    id: item.guid || item.link,
    source,
    logo,
    date: item.pubDate ?? "",
    author: item.creator ?? "",
    title: item.title ?? "",
    ...(source !== "ABC" &&
      source !== "EL DIARIO" && {
        //"ABC" y "EL DIARIO" no tienen "description"
        description: item.contentSnippet ?? "",
      }),
    content: removeSeguirLeyendoLink(getNewsContent(item)),
    url: item.link ?? "",
    image: item["media:content"]?.[0]?.$?.url ?? "",
  };
}

module.exports = { feedFormated };
