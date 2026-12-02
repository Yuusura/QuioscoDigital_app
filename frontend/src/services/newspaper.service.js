async function getAllNewspapers() {
    try {

        const res = await fetch(`http://localhost:3000/api`)
        return await res.json()
    } catch {
        return {
            status: "error",
            message: "Los periódicos no devuelven resultados."
        }
    }
}

async function getNewspaperByName(name) {
    try {

        const res = await fetch(`http://localhost:3000/api/${name}`)
        return await res.json()
    } catch {
        return {
            status: "error",
            message: "Este periódico no devuelve resultados."
        }
    }
}

export {
    getAllNewspapers,
    getNewspaperByName
}