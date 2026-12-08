import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { loadNews } from "../../services/newspaper.service.js";
import NewsList from "../../components/main/NewsList";
import { useReadingList } from "../../context/ReadingListContext.jsx";
import usePullToRefresh from "../../hooks/usePullToRefresh.js";
import "./home.page.scss";

const tabs = ["Todos", "Tus periódicos"];
const allFavoritesOption = "Todos";

export default function Home() {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(0);
  const [visitedTabs, setVisitedTabs] = useState(() => new Set([0]));
  const [selectedFavorite, setSelectedFavorite] = useState(allFavoritesOption);
  const carouselRef = useRef(null);
  const { favoriteNewspapers, isLoading: isUserDataLoading } = useReadingList();

  const fetchNews = useCallback(() => loadNews(), []);

  const refreshNews = useCallback(async () => {
    const data = await fetchNews();
    if (Array.isArray(data)) setNews(data);
  }, [fetchNews]);

  useEffect(() => {
    let cancelled = false;

    fetchNews()
      .then((data) => {
        if (!cancelled && Array.isArray(data)) setNews(data);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [fetchNews]);

  usePullToRefresh(refreshNews);

  const currentFavorite = selectedFavorite === allFavoritesOption ||
      !favoriteNewspapers.includes(selectedFavorite)
    ? allFavoritesOption
    : selectedFavorite;

  const selectedFavoriteNews = useMemo(
    () => news.filter((item) =>
      favoriteNewspapers.includes(item.source) &&
      (currentFavorite === allFavoritesOption || item.source === currentFavorite),
    ),
    [news, favoriteNewspapers, currentFavorite],
  );

  const selectTab = (index) => {
    setActiveTab(index);
    setVisitedTabs((visited) => new Set(visited).add(index));
    const carousel = carouselRef.current;
    if (carousel) {
      carousel.scrollTo({
        left: index * carousel.clientWidth,
        behavior: "smooth",
      });
    }
  };

  const updateActiveTabFromScroll = () => {
    const carousel = carouselRef.current;
    if (!carousel || !carousel.clientWidth) return;

    const index = Math.round(carousel.scrollLeft / carousel.clientWidth);
    setActiveTab((current) => (current === index ? current : index));
    setVisitedTabs((visited) =>
      visited.has(index) ? visited : new Set(visited).add(index),
    );
  };

  return (
    <main className="home-page" aria-label="Portada">
      <div className="home-page__tabs" role="tablist" aria-label="Vistas de portada">
        {tabs.map((tab, index) => {
          const count = index === 0 ? news.length : favoriteNewspapers.length;

          return (
            <button
              key={tab}
              id={`home-tab-${index}`}
              className={activeTab === index ? "is-active" : ""}
              type="button"
              role="tab"
              aria-selected={activeTab === index}
              aria-controls={`home-panel-${index}`}
              onClick={() => selectTab(index)}
            >
              {tab}
              <span>{count}</span>
            </button>
          );
        })}
      </div>

      <div
        className="home-page__carousel"
        ref={carouselRef}
        onScroll={updateActiveTabFromScroll}
      >
        <section
          className="home-page__panel"
          id="home-panel-0"
          role="tabpanel"
          aria-labelledby="home-tab-0"
        >
          {!visitedTabs.has(0) ? null : loading ? (
            <div className="loading-state" role="status">Cargando noticias…</div>
          ) : (
            <NewsList news={news} />
          )}
        </section>

        <section
          className="home-page__panel"
          id="home-panel-1"
          role="tabpanel"
          aria-labelledby="home-tab-1"
        >
          {!visitedTabs.has(1) ? null : loading ? (
            <div className="loading-state" role="status">Cargando noticias…</div>
          ) : isUserDataLoading ? (
            <div className="loading-state" role="status">Cargando tus preferencias…</div>
          ) : favoriteNewspapers.length > 0 ? (
            <>
              <div className="home-page__sources" aria-label="Filtra las noticias por periódico favorito">
                <button
                  type="button"
                  className={currentFavorite === allFavoritesOption ? "is-active" : ""}
                  aria-pressed={currentFavorite === allFavoritesOption}
                  onClick={() => setSelectedFavorite(allFavoritesOption)}
                >
                  Todos
                </button>
                {favoriteNewspapers.map((newspaper) => (
                  <button
                    key={newspaper}
                    type="button"
                    className={currentFavorite === newspaper ? "is-active" : ""}
                    aria-pressed={currentFavorite === newspaper}
                    onClick={() => setSelectedFavorite(newspaper)}
                  >
                    {newspaper}
                  </button>
                ))}
              </div>
              <NewsList news={selectedFavoriteNews} />
            </>
          ) : (
            <div className="home-page__empty">
              <h2>Aún no tienes periódicos favoritos</h2>
              <p>Guarda tus periódicos favoritos y tenlos siempre a mano.</p>
              <button type="button" onClick={() => selectTab(0)}>
                Explorar todos los periódicos
              </button>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
