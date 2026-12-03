import { useEffect, useState } from "react";
import { loadNews } from "../../services/newspaper.service.js";
import NewsList from "../../components/main/NewsList";

export default function Home() {
  const [news, setnews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAllNews() {
      const data = await loadNews();
      setnews(data);
      setLoading(false);
    }
    loadAllNews();
  }, []);

  return (
    <>
      <main>
        {loading
          ? "Cargando..."
          : <NewsList news={news} />}
      </main>
    </>
  );
}
