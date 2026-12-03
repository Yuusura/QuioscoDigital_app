import { useEffect, useState } from "react";
import { useParams } from "react-router"
import { loadSingleNews } from "../../services/newspaper.service";
import NewsList from "../../components/main/NewsList";

export default function Newspaper() {
    const { newspaper } = useParams();
    const [news, setnews] = useState([])
    const [loading, setLoading] = useState(true)


    useEffect(() => {
        async function loadAllNews() {

            const data = await loadSingleNews(newspaper)
            setnews(data)
            setLoading(false)
        }
        loadAllNews()

    }, [newspaper])

    return (
        <>
            <main>
                {
                    loading
                        ? "cargando"
                        : <NewsList news={news} />
                }
            </main>
        </>
    )
}
