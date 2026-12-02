export default function NewsDetails({ oneNew }) {
    return (
        <>
            <div>
                <h1>{oneNew.title}</h1>
                <h2>{oneNew.description}</h2>
                <h3>{oneNew.date}</h3>
                <h3>{oneNew.source}</h3>
                <h3>Leer más</h3>
            </div>
        </>
    )
}