/* Le stockage peut être absent ou bloqué (navigation privée, iframe). */
export const read = <T>(key: string): T | null => {
    try {
        const raw = localStorage.getItem(key)
        return raw ? (JSON.parse(raw) as T) : null
    } catch {
        return null
    }
}

export const write = (key: string, value: unknown) => {
    try {
        localStorage.setItem(key, JSON.stringify(value))
    } catch {
        /* les données restent en mémoire jusqu'à la fermeture */
    }
}
