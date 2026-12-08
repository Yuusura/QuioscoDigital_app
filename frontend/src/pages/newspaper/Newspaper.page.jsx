import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router";
import { loadSingleNews } from "../../services/newspaper.service";
import NewsList from "../../components/main/NewsList";
import usePullToRefresh from "../../hooks/usePullToRefresh.js";

// Carga y presenta las noticias del periódico seleccionado.
export default function Newspaper() {
    const { newspaper } = useParams();
    const [news, setnews] = useState([]);
    const [loading, setLoading] = useState(true);


    const refreshNews = useCallback(async () => {
        const data = await loadSingleNews(newspaper);
        if (Array.isArray(data)) setnews(data);
    }, [newspaper]);

    useEffect(() => {
        refreshNews().finally(() => setLoading(false));
    }, [refreshNews]);

    usePullToRefresh(refreshNews);

    return (
        <>
            <main className="news-feed" aria-label={`Noticias de ${newspaper}`}>
                {
                    loading
                        ? <div className="loading-state" role="status">Cargando noticias…</div>
                        : <NewsList news={news} />
                }
            </main>
        </>
    );
}
