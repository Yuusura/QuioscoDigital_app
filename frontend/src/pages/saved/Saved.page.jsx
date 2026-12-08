import NewsList from "../../components/main/NewsList";
import { useReadingList } from "../../context/ReadingListContext.jsx";
import { Link } from "react-router";
import SavedNews from "../../components/savedNews/SavedNews.jsx";

// Presenta las noticias guardadas para leer más tarde.
export default function Saved() {
  const { savedNews, isLoading } = useReadingList();

  return (
    <SavedNews>
      <main className="saved-page">
      <header className="saved-page__header">
        <p>Tu espacio personal</p>
        <h1>Leer más tarde</h1>
      </header>

      <section className="saved-page__news" aria-label="Noticias para leer más tarde">
        {isLoading ? (
          <div className="loading-state" role="status">Cargando tus noticias guardadas…</div>
        ) : savedNews.length > 0 ? (
          <NewsList news={savedNews.map((entry) => entry.news)} />
        ) : (
          <div className="saved-page__empty">
            <p>Guarda aquí las noticias que no quieres perderte. Léelas cuando quieras.</p>
            <Link to="/">Explorar todas las noticias</Link>
          </div>
        )}
      </section>
      </main>
    </SavedNews>
  );
}
