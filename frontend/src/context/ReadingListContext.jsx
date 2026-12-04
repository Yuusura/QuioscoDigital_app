import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

const ReadingListContext = createContext(null);
const SAVED_NEWS_KEY = "quioscoDigital:savedNews:v1";
const FAVORITE_NEWSPAPERS_KEY = "quioscoDigital:favoriteNewspapers:v1";

function readStorage(key) {
  try {
    const stored = JSON.parse(localStorage.getItem(key) ?? "null");
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // The feature remains usable for the current session if storage is unavailable.
  }
}

export function ReadingListProvider({ children }) {
  const [savedNews, setSavedNews] = useState(() => readStorage(SAVED_NEWS_KEY));
  const [favoriteNewspapers, setFavoriteNewspapers] = useState(() =>
    readStorage(FAVORITE_NEWSPAPERS_KEY),
  );

  useEffect(() => writeStorage(SAVED_NEWS_KEY, savedNews), [savedNews]);
  useEffect(
    () => writeStorage(FAVORITE_NEWSPAPERS_KEY, favoriteNewspapers),
    [favoriteNewspapers],
  );

  const savedNewsIds = useMemo(
    () => new Set(savedNews.map((entry) => entry.cardId)),
    [savedNews],
  );
  const favoriteNewspaperNames = useMemo(
    () => new Set(favoriteNewspapers),
    [favoriteNewspapers],
  );

  const toggleSavedNews = useCallback((cardId, news) => {
    setSavedNews((current) => {
      if (current.some((entry) => entry.cardId === cardId)) {
        return current.filter((entry) => entry.cardId !== cardId);
      }

      return [...current, { cardId, news }];
    });
  }, []);

  const toggleFavoriteNewspaper = useCallback((newspaper) => {
    setFavoriteNewspapers((current) =>
      current.includes(newspaper)
        ? current.filter((name) => name !== newspaper)
        : [...current, newspaper],
    );
  }, []);

  const value = useMemo(
    () => ({
      savedNews,
      favoriteNewspapers,
      savedNewsIds,
      favoriteNewspaperNames,
      toggleSavedNews,
      toggleFavoriteNewspaper,
    }),
    [
      savedNews,
      favoriteNewspapers,
      savedNewsIds,
      favoriteNewspaperNames,
      toggleSavedNews,
      toggleFavoriteNewspaper,
    ],
  );

  return (
    <ReadingListContext.Provider value={value}>
      {children}
    </ReadingListContext.Provider>
  );
}

export function useReadingList() {
  const context = useContext(ReadingListContext);
  if (!context) {
    throw new Error("useReadingList debe usarse dentro de ReadingListProvider");
  }
  return context;
}
