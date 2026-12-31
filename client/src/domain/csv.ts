import type { Item, Room } from './types'

/** Un tableur exécute une cellule qui commence par = + - @ : on la neutralise. */
const cell = (v: string | number | null) => {
    if (typeof v === 'number') return String(v).replace('.', ',')
    const s = v ?? ''
    return `"${(/^[=+\-@\t\r]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`
}

export const toCsv = (items: Item[], rooms: Room[]) =>
    [
        [
            'Pièce',
            'Achat',
            'Prix',
            'Date',
            'Utilisations',
            'Garantie (mois)',
            'Note',
        ],
        ...[...items]
            .sort((a, b) => b.purchase_date.localeCompare(a.purchase_date))
            .map((i) => [
                rooms.find((r) => r.id === i.room_id)?.name ?? '',
                i.name,
                i.price,
                i.purchase_date,
                i.uses,
                i.warranty_months,
                i.description,
            ]),
    ]
        .map((row) => row.map(cell).join(';'))
        .join('\r\n')
