/** Géométrie de la maison en coupe : deux pièces par étage, le toit s'adapte. */
export const WIDTH = 420
const LEFT = 26
const INNER = 324
const WALL = 7
const ROOM_H = 104
const ROOF_H = 78
const TOP = 26

export interface Cell {
    x: number
    y: number
    w: number
    h: number
}

export const houseLayout = (count: number) => {
    const floors = Math.max(1, Math.ceil(count / 2))
    const roofBase = TOP + ROOF_H
    const ground = roofBase + floors * (ROOM_H + WALL) + WALL
    const half = (INNER - WALL * 3) / 2
    const cells: Cell[] = Array.from({ length: Math.max(1, count) }, (_, i) => {
        const floor = Math.floor(i / 2)
        const alone = i === count - 1 && count % 2 === 1
        return {
            x: LEFT + WALL + (i % 2) * (half + WALL),
            y: ground - WALL - (floor + 1) * ROOM_H - floor * WALL,
            w: alone || count === 0 ? INNER - WALL * 2 : half,
            h: ROOM_H,
        }
    })
    return {
        cells,
        ground,
        height: ground + 34,
        roofBase,
        left: LEFT,
        width: INNER,
        top: TOP,
        /** Le palier, à droite de la maison, où les envies attendent. */
        step: { x: LEFT + INNER + 8, y: ground },
    }
}

/** Jusqu'à quatre objets posés au sol d'une pièce. */
export const slots = (cell: Cell, n: number) => {
    const size = 34
    const gap = (cell.w - n * size) / (n + 1)
    return Array.from({ length: n }, (_, i) => ({
        x: cell.x + gap + i * (size + gap),
        y: cell.y + cell.h - size,
        size,
    }))
}
