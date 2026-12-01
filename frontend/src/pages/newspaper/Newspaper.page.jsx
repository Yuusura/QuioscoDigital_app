import { useParams } from "react-router"

export default function Newspaper() {
    const { newspaper } = useParams();

    return (
        <>
            <main>
                Soy el Newspaper: {newspaper}
            </main>
        </>
    )
}