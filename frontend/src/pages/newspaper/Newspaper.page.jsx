import { useEffect, useState } from "react";
import { useParams } from "react-router"
import { getNewspaperByName } from "../../services/newspaper.service";
import NewsDetails from "../../components/main/NewsDetails";

export default function Newspaper() {
    const { newspaper } = useParams();
    const [news, setnews] = useState([])
    const [loading, setLoading] = useState(true)


    useEffect(() => {
        async function loadAllNews() {

            const data = await getNewspaperByName(newspaper)
            setnews(data)
            setLoading(false)
        }
        loadAllNews()

    }, [newspaper])

    return (
        <>
            <main>
                Soy el Newspaper: {newspaper}
                {
                    loading
                        ? "cargando"
                        :
                        news.map(oneNew => (
                            <NewsDetails oneNew={oneNew} />
                        ))
                }
            </main>
        </>
    )
}