import NewsList from "../../components/main/NewsList";
import { useReadingList } from "../../context/ReadingListContext.jsx";
import "./saved.page.scss";

export default function Saved() {
  const { savedNews } = useReadingList();

  return (
    <main className="saved-page">
      <header className="saved-page__header">
        <p>Tu espacio personal</p>
        <h1>Leer más tarde</h1>
      </header>

      <section className="saved-page__news" aria-label="Noticias para leer más tarde">
        {savedNews.length > 0 ? (
          <NewsList news={savedNews.map((entry) => entry.news)} />
        ) : (
          <p className="saved-page__empty">
            Guarda aquí las noticias que no quieres perderte. Léelas cuando quieras.
          </p>
        )}
      </section>
    </main>
  );
}
