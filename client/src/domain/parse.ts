import { addDays, toDay } from './format'
import { fold, isConsumable, roomHints } from './objects'
import type { Room } from './types'

export interface ParsedExpense {
    name: string
    price: number | null
    room: Room | null
    purchase_date: string
    warranty_months: number | null
    uses: number | null
}

const DAYS = [
    'dimanche',
    'lundi',
    'mardi',
    'mercredi',
    'jeudi',
    'vendredi',
    'samedi',
]

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/**
 * Lit une phrase comme « canapé 640 salon hier garantie 5 ans ».
 * Tout se passe sur l'appareil : aucune phrase n'est envoyée ailleurs.
 */
export const parseExpense = (
    text: string,
    rooms: Room[],
    today = toDay(new Date())
): ParsedExpense => {
    // NFC : une lettre accentuée = un caractère, donc `fold` garde les positions.
    let rest = ` ${text.normalize('NFC').replace(/\s+/g, ' ').trim()} `
    const take = (re: RegExp) => {
        const m = re.exec(fold(rest))
        if (m)
            rest = `${rest.slice(0, m.index)} ${rest.slice(m.index + m[0].length)}`
        return m
    }

    let warranty: number | null = null
    const w = take(/ garantie?s? (?:de )?(\d+) ?(ans?|mois)(?= )/)
    if (w) warranty = Number(w[1]) * (w[2] === 'mois' ? 1 : 12)

    let date = today
    let m: RegExpExecArray | null
    if (take(/ avant[- ]hier(?= )/)) date = addDays(today, -2)
    else if (take(/ hier(?= )/)) date = addDays(today, -1)
    else if (take(/ aujourd['’]?hui(?= )/)) date = today
    else if ((m = take(/ il y a (\d+) (jours?|semaines?|mois)(?= )/))) {
        const unit = m[2].startsWith('j') ? 1 : m[2].startsWith('s') ? 7 : 30
        date = addDays(today, -Number(m[1]) * unit)
    } else if (
        (m = take(/ (?:le )?(\d{1,2})\/(\d{1,2})(?:\/(\d{4}|\d{2}))?(?= )/))
    ) {
        const thisYear = Number(today.slice(0, 4))
        const year = m[3]
            ? Number(m[3].length === 2 ? `20${m[3]}` : m[3])
            : thisYear
        const at = (y: number) => new Date(y, Number(m![2]) - 1, Number(m![1]))
        const real = at(year).getMonth() === Number(m[2]) - 1
        if (real) {
            date = toDay(at(year))
            if (!m[3] && date > today) date = toDay(at(year - 1))
        }
    } else if (
        (m = take(new RegExp(` (${DAYS.join('|')})(?: dernier)?(?= )`)))
    ) {
        const now = new Date(`${today}T12:00:00`).getDay()
        date = addDays(today, -((now - DAYS.indexOf(m[1]) + 7) % 7 || 7))
    }

    // Prix : d'abord un nombre suivi de €, sinon le dernier nombre de la phrase.
    const number = String.raw`(\d{1,3}(?: \d{3})+|\d+)(?:[.,](\d{1,2}))?`
    const p =
        take(new RegExp(` ${number} ?(?:€|euros?|eur)(?= )`)) ??
        take(new RegExp(` ${number}(?= )(?!.* \\d+(?:[.,]\\d+)? )`))
    const price = p ? Number(`${p[1].replace(/ /g, '')}.${p[2] ?? '0'}`) : null

    // Pièce : la plus longue d'abord, pour préférer « salle de bain » à « salle ».
    let room: Room | null = null
    for (const r of [...rooms].sort((a, b) => b.name.length - a.name.length)) {
        const name = escapeRe(fold(r.name.normalize('NFC').trim()))
        if (
            name &&
            take(
                new RegExp(
                    ` (?:(?:dans|pour) )?(?:(?:le|la|les|ma|mon) )?${name}(?= )`
                )
            )
        ) {
            room = r
            break
        }
    }

    const cleaned = rest
        .replace(/\s+/g, ' ')
        .trim()
        .replace(/ (?:à|a|pour|de|dans)$/i, '')
        .replace(/^(?:un|une|des|du|le|la|les) /i, '')
        .trim()
    const name = cleaned.charAt(0).toUpperCase() + cleaned.slice(1)

    if (!room) {
        for (const hint of roomHints(name)) {
            room = rooms.find((r) => fold(r.name).includes(hint)) ?? null
            if (room) break
        }
    }

    const consumable = isConsumable(name)
    return {
        name,
        price,
        room,
        purchase_date: date,
        warranty_months: warranty ?? (consumable || !name ? null : 24),
        uses: consumable ? null : 0,
    }
}
