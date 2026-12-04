function getNewsContent(item) {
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

module.exports = { getNewsContent };
