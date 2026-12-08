import { memo } from "react";
import DOMPurify from "dompurify";
import "./newsDetails.scss";

const contentSanitizerOptions = {
  ALLOWED_TAGS: [
    "p",
    "br",
    "strong",
    "b",
    "em",
    "i",
    "u",
    "s",
    "blockquote",
    "ul",
    "ol",
    "li",
    "h2",
    "h3",
    "h4",
    "a",
    "div",
    "span",
    "hr",
  ],
  ALLOWED_ATTR: ["href", "title"],
  ALLOW_DATA_ATTR: false,
  ALLOW_ARIA_ATTR: false,
};

// Presenta una noticia y sus acciones de lectura y guardado.
function NewsDetails({
  oneNew,
  cardId,
  expanded,
  onToggle,
  isSaved,
  isFavorite,
  isRead,
  onSaveToggle,
  onFavoriteToggle,
}) {
  const logoClass = (oneNew.source ?? "medio")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  const date = new Date(oneNew.date);
  const dateTime = Number.isNaN(date.getTime())
    ? undefined
    : date.toISOString();
  const formattedContent =
    expanded && oneNew.content
      ? DOMPurify.sanitize(oneNew.content, contentSanitizerOptions)
      : "";

  return (
    <article className="news-card">
      <div className="news-card__masthead">
        {oneNew.logo && (
          <span
            className={`news-card__logo-frame news-card__logo-frame--${logoClass}`}
          >
            <img
              className="news-card__logo"
              src={oneNew.logo}
              alt={`Logo de ${oneNew.source}`}
            />
          </span>
        )}
        <button
          className="news-card__action"
          type="button"
          aria-pressed={isFavorite}
          disabled={!oneNew.source}
          onClick={() => onFavoriteToggle(oneNew.source)}
        >
          <span aria-hidden="true">{isFavorite ? "★" : "☆"}</span>
          {isFavorite ? "Periódico favorito" : "Añadir periódico a favoritos"}
        </button>
      </div>

      <h2 className="news-card__title">{oneNew.title}</h2>

      {oneNew.description && (
        <p className="news-card__summary">{oneNew.description}</p>
      )}

      {expanded && oneNew.image && (
        <figure className="news-card__image">
          <img
            src={oneNew.image}
            alt={oneNew.title ? `Imagen de ${oneNew.title}` : ""}
            loading="lazy"
            decoding="async"
          />
        </figure>
      )}

      <p className="news-card__byline">
        <span className="news-card__section">{oneNew.source}</span>
        <span aria-hidden="true">·</span>
        <time dateTime={dateTime}>
          {date.toLocaleDateString("es-ES", {
            timeZone: "Europe/Madrid",
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
          <span aria-hidden="true"> · </span>
          {date.toLocaleTimeString("es-ES", {
            timeZone: "Europe/Madrid",
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
          })}
          h
        </time>
        <span aria-hidden="true">·</span>
        <span>Por {oneNew.author || oneNew.source || "Redacción"}</span>
      </p>

      <div className="news-card__actions" aria-label="Acciones de la noticia">
        <button
          className="news-card__action"
          type="button"
          aria-pressed={isSaved}
          onClick={() => onSaveToggle(cardId, oneNew)}
        >
          <span aria-hidden="true">{isSaved ? "✓" : "＋"}</span>
          {isSaved ? "Guardada para más tarde" : "Guardar para más tarde"}
        </button>
      </div>

      <div className="news-card__read-row">
        <button
          className="news-card__toggle"
          type="button"
          aria-expanded={expanded}
          onClick={() => onToggle(cardId, oneNew)}
        >
          {expanded ? "Cerrar noticia" : isRead ? "Volver a leer" : "Leer noticia completa"}
          <span aria-hidden="true">{expanded ? "−" : "+"}</span>
        </button>
        {isRead && (
          <span className="news-card__read-status">
            <span className="news-card__read-checks" aria-hidden="true">✓</span>
            Leída
          </span>
        )}
      </div>

      {expanded && (
        <section className="news-card__body" aria-label="Noticia completa">
          {formattedContent && (
            <div
              className="news-card__content"
              dangerouslySetInnerHTML={{ __html: formattedContent }}
            />
          )}
          {oneNew.url && (
            <a
              className="news-card__source-link"
              href={oneNew.url}
              target="_blank"
              rel="noreferrer"
            >
              Ir a noticia original en {oneNew.source || "el periódico original"}
              <span aria-hidden="true"> ↗</span>
            </a>
          )}
        </section>
      )}
    </article>
  );
}

export default memo(NewsDetails);
