import { addMonths, daysBetween } from './format'
import type { Item, Room, Wish } from './types'

export const sum = (items: { price: number }[]) =>
    items.reduce((t, i) => t + i.price, 0)

/** Coût par utilisation. null quand on ne le suit pas ou jamais utilisé. */
export const costPerUse = (item: Item) =>
    item.uses ? item.price / item.uses : null

/** Achat d'au moins 30 €, possédé depuis 30 jours, utilisé moins d'une fois par mois. */
export const isAsleep = (item: Item, today: string) => {
    if (item.uses === null || item.price < 30) return false
    const owned = daysBetween(item.purchase_date, today)
    return owned >= 30 && item.uses / (owned / 30) < 1
}

export const asleep = (items: Item[], today: string) =>
    items
        .filter((i) => isAsleep(i, today))
        .sort((a, b) => b.price / (b.uses || 1) - a.price / (a.uses || 1))

export const warrantyEnd = (item: Item) =>
    item.warranty_months
        ? addMonths(item.purchase_date, item.warranty_months)
        : null

export const warranties = (items: Item[], today: string) =>
    items
        .flatMap((item) => {
            const end = warrantyEnd(item)
            if (!end) return []
            const total = Math.max(1, daysBetween(item.purchase_date, end))
            const left = daysBetween(today, end)
            return [
                {
                    item,
                    end,
                    left,
                    ratio: Math.min(1, Math.max(0, left / total)),
                },
            ]
        })
        .sort((a, b) => a.left - b.left)

/** Les mois « AAAA-MM » du premier achat (12 minimum) à aujourd'hui. */
export const monthly = (items: Item[], today: string) => {
    const first = items.reduce(
        (min, i) => (i.purchase_date < min ? i.purchase_date : min),
        addMonths(today, -11)
    )
    const totals = new Map<string, number>()
    for (const i of items) {
        const key = i.purchase_date.slice(0, 7)
        totals.set(key, (totals.get(key) ?? 0) + i.price)
    }
    const out: { month: string; total: number }[] = []
    const start = first.slice(0, 7) + '-01'
    for (let n = 0; ; n++) {
        const month = addMonths(start, n).slice(0, 7)
        if (month > today.slice(0, 7)) return out
        out.push({ month, total: totals.get(month) ?? 0 })
    }
}

/** Part de lumière d'une pièce, de 0 (vide) à 1 (la plus dépensière). */
export const lightLevels = (rooms: Room[], items: Item[]) => {
    const totals = rooms.map((r) =>
        sum(items.filter((i) => i.room_id === r.id))
    )
    const max = Math.max(...totals, 0)
    return totals.map((t) => (max > 0 && t > 0 ? 0.35 + 0.65 * (t / max) : 0))
}

export const savedByWaiting = (wishes: Wish[]) =>
    sum(wishes.filter((w) => w.status === 'dropped'))
