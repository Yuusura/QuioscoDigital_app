import { memo } from "react";

function NewsDetails({ oneNew, cardId, expanded, onToggle }) {
  return (
    <article>
      {oneNew.logo && (
        <img src={oneNew.logo} alt={`Logo de ${oneNew.source}`} />
      )}
      <h1>{oneNew.title}</h1>
      <h2>{oneNew.description}</h2>
      <h5>
        {oneNew.source} ·{" "}
        {new Date(oneNew.date).toLocaleDateString("es-ES", {
          timeZone: "Europe/Madrid",
          day: "numeric",
          month: "long",
          year: "numeric",
        })}{" "}
        ·{" "}
        {new Date(oneNew.date).toLocaleTimeString("es-ES", {
          timeZone: "Europe/Madrid",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        })}
        h · Por {oneNew.author || "Autor desconocido"}
      </h5>

      <button type="button" onClick={() => onToggle(cardId)}>
        {expanded ? "- Leer menos" : "+ Leer más"}
      </button>

      {expanded && (
        <div>
          <p>{oneNew.content}</p>
          <h4>
            Ir a la noticia original:{" "}
            <a href={oneNew.url} target="_blank" rel="noreferrer">
              {oneNew.url}
            </a>
          </h4>
        </div>
      )}
    </article>
  );
}

export default memo(NewsDetails);
