import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import NewsDetails from "./NewsDetails";
import { useReadingList } from "../../context/ReadingListContext.jsx";

// Presenta las noticias y conecta sus acciones con el estado del usuario.
export default function NewsList({ news }) {
  const {
    savedNewsIds,
    favoriteNewspaperNames,
    toggleSavedNews,
    toggleFavoriteNewspaper,
    readNewsIds,
    loadReadNewsStatus,
    markNewsAsRead,
  } = useReadingList();
  const [expandedNewsId, setExpandedNewsId] = useState(null);
  const expandedNewsIdRef = useRef(null);
  const newsRefs = useRef({});
  const pendingScrollCompensation = useRef(null);

  const visibleNews = Array.isArray(news) ? news : [];

  useEffect(() => {
    loadReadNewsStatus(visibleNews.slice(0, 500).map((oneNew) => oneNew.cardId));
  }, [visibleNews, loadReadNewsStatus]);

  const toggleNews = useCallback((id, oneNew) => {
    if (expandedNewsIdRef.current === id) {
      expandedNewsIdRef.current = null;
      setExpandedNewsId(null);
      return;
    }

    void markNewsAsRead(id, oneNew);

    const element = newsRefs.current[id];
    pendingScrollCompensation.current = element
      ? { id, top: element.getBoundingClientRect().top }
      : null;

    expandedNewsIdRef.current = id;
    setExpandedNewsId(id);
  }, [markNewsAsRead]);

  useLayoutEffect(() => {
    const pending = pendingScrollCompensation.current;
    if (!pending || pending.id !== expandedNewsId) return;

    const element = newsRefs.current[pending.id];
    if (element) {
      const newTop = element.getBoundingClientRect().top;
      window.scrollBy({ top: newTop - pending.top, behavior: "instant" });
    }

    pendingScrollCompensation.current = null;
  }, [expandedNewsId]);

  return visibleNews.map((oneNew) => {
    const cardId = oneNew.cardId;

    return (
      <div
        key={cardId}
        ref={(element) => {
          if (element) newsRefs.current[cardId] = element;
          else delete newsRefs.current[cardId];
        }}
      >
        <NewsDetails
          oneNew={oneNew}
          cardId={cardId}
          expanded={expandedNewsId === cardId}
          onToggle={toggleNews}
          isSaved={savedNewsIds.has(cardId)}
          isFavorite={favoriteNewspaperNames.has(oneNew.source)}
          isRead={readNewsIds.has(cardId)}
          onSaveToggle={toggleSavedNews}
          onFavoriteToggle={toggleFavoriteNewspaper}
        />
      </div>
    );
  });
}
