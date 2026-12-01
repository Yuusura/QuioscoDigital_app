import { useEffect, useState } from "react";
import { useParams } from "react-router"
import getNewspaperByName from "../../services/newspaper.service";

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
                            <div>
                                <h1>{oneNew.title}</h1>
                                <h2>{oneNew.description}</h2>
                                <h3>{oneNew.date}</h3>
                                <h3>Leer más</h3>
                            </div>
                        ))
                }
            </main>
        </>
    )
}