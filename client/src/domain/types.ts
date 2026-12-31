export interface Room {
    id: string
    name: string
    color: string
    description: string
}

export interface Item {
    id: string
    room_id: string
    name: string
    description: string
    price: number
    /** AAAA-MM-JJ */
    purchase_date: string
    /** null : on ne compte pas les utilisations (courses, loyer…) */
    uses: number | null
    /** null : pas de garantie suivie */
    warranty_months: number | null
}

export type WishStatus = 'waiting' | 'bought' | 'dropped'

export interface Wish {
    id: string
    name: string
    price: number
    room_id: string | null
    /** AAAA-MM-JJ */
    created_on: string
    /** AAAA-MM-JJ */
    decide_on: string
    status: WishStatus
}

export interface HomeData {
    rooms: Room[]
    items: Item[]
    wishes: Wish[]
    hourlyRate: number | null
}
