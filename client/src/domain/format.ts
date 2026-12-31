const whole = new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
})
const precise = new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
})

/** 640 → « 640 € », 12.5 → « 12,50 € » */
export const euros = (n: number) =>
    Number.isInteger(n) || Math.abs(n) >= 1000
        ? whole.format(n)
        : precise.format(n)

export const formatDate = (iso: string) => {
    const d = parseDay(iso)
    return isNaN(d.getTime())
        ? ''
        : d.toLocaleDateString('fr-FR', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
          })
}

export const plural = (n: number, one: string, many = one + 's') =>
    `${n.toLocaleString('fr-FR')} ${Math.abs(n) < 2 ? one : many}`

/** « 45 min », « 12 h », « 3 h 30 » */
export const workTime = (price: number, hourlyRate: number) => {
    const minutes = Math.round((price / hourlyRate) * 60)
    if (minutes < 60) return `${minutes} min`
    const h = Math.floor(minutes / 60)
    const m = minutes % 60
    return h >= 10 || m === 0
        ? `${Math.round(minutes / 60).toLocaleString('fr-FR')} h`
        : `${h} h ${String(m).padStart(2, '0')}`
}

/* Dates : toujours en heure locale, jamais en UTC. */
export const toDay = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

export const parseDay = (iso: string) => {
    const [y, m, d] = iso.slice(0, 10).split('-').map(Number)
    return new Date(y, m - 1, d)
}

export const addDays = (iso: string, n: number) => {
    const d = parseDay(iso)
    d.setDate(d.getDate() + n)
    return toDay(d)
}

/** Ajoute des mois sans déborder : 31 janv. + 1 mois = 28 févr. */
export const addMonths = (iso: string, n: number) => {
    const d = parseDay(iso)
    const day = d.getDate()
    d.setDate(1)
    d.setMonth(d.getMonth() + n)
    const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()
    d.setDate(Math.min(day, last))
    return toDay(d)
}

export const daysBetween = (a: string, b: string) =>
    Math.round((parseDay(b).getTime() - parseDay(a).getTime()) / 86_400_000)

/** « 12,50 » ou « 1 299 » → nombre ; null si ce n'en est pas un. */
export const toNumber = (s: string) => {
    const clean = s.replace(/[\s€]/g, '').replace(',', '.')
    const n = Number(clean)
    return clean !== '' && Number.isFinite(n) && n >= 0 ? n : null
}
