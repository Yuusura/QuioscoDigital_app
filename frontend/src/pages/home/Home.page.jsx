import { useEffect, useState } from "react";
import { getAllNewspapers } from "../../services/newspaper.service.js";
import NewsDetails from "../../components/main/NewsDetails";

export default function Home() {
    const [news, setnews] = useState([])
    const [loading, setLoading] = useState(true)


    useEffect(() => {
        async function loadAllNews() {

            const data = await getAllNewspapers()
            setnews(data)
            setLoading(false)
        }
        loadAllNews()

    }, [])

    return (
        <>
            <main>
                Inicio
                {
                    loading
                        ? "cargando"
                        :
                        news.map(oneNew => (
                            <NewsDetails oneNew={oneNew}/>
                        ))
                }
            </main>
        </>
    )
}