import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import NewsDetails from "./NewsDetails";
import { useReadingList } from "../../context/ReadingListContext.jsx";

function getCardId(oneNew) {
  const identity = oneNew.id ?? oneNew.url ?? `${oneNew.title ?? ""}:${oneNew.date ?? ""}`;
  return `${oneNew.source ?? ""}:${identity}`;
}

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

  const uniqueNews = useMemo(() => {
    if (!Array.isArray(news)) return [];

    const seen = new Set();
    return news.filter((oneNew) => {
      const identity = getCardId(oneNew);
      if (seen.has(identity)) return false;
      seen.add(identity);
      return true;
    });
  }, [news]);

  useEffect(() => {
    loadReadNewsStatus(uniqueNews.slice(0, 500).map(getCardId));
  }, [uniqueNews, loadReadNewsStatus]);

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

  return uniqueNews.map((oneNew) => {
    const cardId = getCardId(oneNew);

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
