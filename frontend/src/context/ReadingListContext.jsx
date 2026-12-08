import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  getUserState,
  getReadNewsStatus,
  markNewsAsRead as markNewsAsReadRequest,
  removeSavedNews,
  saveNews,
  toggleFavoriteNewspaper as toggleFavoriteNewspaperRequest,
} from "../services/userData.service.js";

const ReadingListContext = createContext(null);

// Carga del backend y comparte favoritos, guardados e historial.
export function ReadingListProvider({ children }) {
  const [savedNews, setSavedNews] = useState([]);
  const [favoriteNewspapers, setFavoriteNewspapers] = useState([]);
  const [readNewsIds, setReadNewsIds] = useState(() => new Set());
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    getUserState()
      .then((state) => {
        if (!active) return;
        setSavedNews(Array.isArray(state.savedNews) ? state.savedNews : []);
        setFavoriteNewspapers(
          Array.isArray(state.favoriteNewspapers) ? state.favoriteNewspapers : [],
        );
      })
      .catch((error) => {
        if (error.status !== 401) {
          console.error("No se pudieron cargar los datos del usuario:", error);
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const savedNewsIds = useMemo(
    () => new Set(savedNews.map((entry) => entry.cardId)),
    [savedNews],
  );
  const favoriteNewspaperNames = useMemo(
    () => new Set(favoriteNewspapers),
    [favoriteNewspapers],
  );

  const toggleSavedNews = useCallback(async (cardId, news) => {
    const isSaved = savedNews.some((entry) => entry.cardId === cardId);

    try {
      if (isSaved) {
        await removeSavedNews(cardId);
        setSavedNews((current) => current.filter((entry) => entry.cardId !== cardId));
      } else {
        await saveNews(cardId, news);
        setSavedNews((current) =>
          current.some((entry) => entry.cardId === cardId)
            ? current
            : [{ cardId, news }, ...current],
        );
      }
    } catch (error) {
      if (error.status !== 401) {
        console.error("No se pudo actualizar la lista de lectura:", error);
      }
    }
  }, [savedNews]);

  const toggleFavoriteNewspaper = useCallback(async (newspaperName) => {
    try {
      const state = await toggleFavoriteNewspaperRequest(newspaperName);
      setFavoriteNewspapers(
        Array.isArray(state.favoriteNewspapers) ? state.favoriteNewspapers : [],
      );
    } catch (error) {
      if (error.status !== 401) {
        console.error("No se pudieron actualizar los periódicos favoritos:", error);
      }
    }
  }, []);

  const loadReadNewsStatus = useCallback(async (cardIds) => {
    if (!cardIds.length) return;
    try {
      const { readCardIds = [] } = await getReadNewsStatus(cardIds);
      setReadNewsIds((current) => new Set([...current, ...readCardIds]));
    } catch (error) {
      if (error.status !== 401) {
        console.error("No se pudo consultar el estado de lectura:", error);
      }
    }
  }, []);

  const markNewsAsRead = useCallback(async (cardId, news) => {
    try {
      await markNewsAsReadRequest(cardId, news);
      setReadNewsIds((current) => {
        if (current.has(cardId)) return current;
        return new Set([...current, cardId]);
      });
    } catch (error) {
      if (error.status !== 401) {
        console.error("No se pudo marcar la noticia como leída:", error);
      }
    }
  }, []);

  const value = useMemo(
    () => ({
      savedNews,
      favoriteNewspapers,
      savedNewsIds,
      favoriteNewspaperNames,
      readNewsIds,
      isLoading,
      toggleSavedNews,
      toggleFavoriteNewspaper,
      loadReadNewsStatus,
      markNewsAsRead,
    }),
    [
      savedNews,
      favoriteNewspapers,
      savedNewsIds,
      favoriteNewspaperNames,
      readNewsIds,
      isLoading,
      toggleSavedNews,
      toggleFavoriteNewspaper,
      loadReadNewsStatus,
      markNewsAsRead,
    ],
  );

  return (
    <ReadingListContext.Provider value={value}>
      {children}
    </ReadingListContext.Provider>
  );
}

// Context providers expose their hook from the same module in this project.
// Devuelve el estado de lectura compartido o informa si falta su proveedor.
export function useReadingList() {
  const context = useContext(ReadingListContext);
  if (!context) {
    throw new Error("useReadingList debe usarse dentro de ReadingListProvider");
  }
  return context;
}
