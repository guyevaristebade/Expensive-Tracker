import type { SupabaseClient, User } from '@supabase/supabase-js'
import type { HomeData, Item, Room, Wish } from '../domain/types'
import { read, write } from '../lib/storage'
import { demoHome } from './demo'

/** Un même contrat pour l'essai local et pour le compte en ligne. */
export interface Repository {
    load(): Promise<HomeData & { needsMigration: boolean }>
    saveRoom(room: Room): Promise<void>
    deleteRoom(id: string): Promise<void>
    saveItem(item: Item): Promise<void>
    deleteItem(id: string): Promise<void>
    saveWish(wish: Wish): Promise<void>
    setHourlyRate(rate: number | null): Promise<void>
}

const KEY = 'expensive-tracker:essai'

export const saveLocalHome = (home: HomeData) => write(KEY, home)

export const localRepository = (): Repository => {
    let home = read<HomeData>(KEY) ?? demoHome()
    const commit = (next: Partial<HomeData>) => {
        home = { ...home, ...next }
        saveLocalHome(home)
        return Promise.resolve()
    }
    const put = <T extends { id: string }>(list: T[], x: T) =>
        list.some((y) => y.id === x.id)
            ? list.map((y) => (y.id === x.id ? x : y))
            : [...list, x]
    return {
        load: () => Promise.resolve({ ...home, needsMigration: false }),
        saveRoom: (r) => commit({ rooms: put(home.rooms, r) }),
        deleteRoom: (id) =>
            commit({
                rooms: home.rooms.filter((r) => r.id !== id),
                items: home.items.filter((i) => i.room_id !== id),
                wishes: home.wishes.map((w) =>
                    w.room_id === id ? { ...w, room_id: null } : w
                ),
            }),
        saveItem: (i) => commit({ items: put(home.items, i) }),
        deleteItem: (id) =>
            commit({ items: home.items.filter((i) => i.id !== id) }),
        saveWish: (w) => commit({ wishes: put(home.wishes, w) }),
        setHourlyRate: (hourlyRate) => commit({ hourlyRate }),
    }
}

const check = ({ error }: { error: { message: string } | null }) => {
    if (error) throw new Error(error.message)
}

export const cloudRepository = (db: SupabaseClient, user: User): Repository => {
    let extended = true // colonnes et table de supabase/migrations présentes ?
    return {
        async load() {
            const [rooms, items, wishes, probe] = await Promise.all([
                db
                    .from('rooms')
                    .select('*')
                    .eq('owner_id', user.id)
                    .order('created_at'),
                db
                    .from('items')
                    .select('*, rooms!inner(owner_id)')
                    .eq('rooms.owner_id', user.id),
                db.from('wishes').select('*').eq('owner_id', user.id),
                db.from('items').select('uses, warranty_months').limit(1),
            ])
            check(rooms)
            check(items)
            // 42P01 / PGRST205 : table absente. 42703 : colonne absente.
            const missing = (e: { code: string } | null) =>
                !!e &&
                ['42P01', 'PGRST205', '42703', 'PGRST204'].includes(e.code)
            extended = !missing(wishes.error) && !missing(probe.error)
            if (extended) check(wishes)
            return {
                rooms: (rooms.data ?? []).map((r) => ({
                    id: r.id,
                    name: r.name,
                    color: r.color || '#7C8CF0',
                    description: r.description ?? '',
                })),
                items: (items.data ?? []).map((i) => ({
                    id: i.id,
                    room_id: i.room_id,
                    name: i.name,
                    description: i.description ?? '',
                    price: Number(i.price ?? 0),
                    purchase_date: String(
                        i.purchase_date ?? i.created_at
                    ).slice(0, 10),
                    uses: i.uses ?? null,
                    warranty_months: i.warranty_months ?? null,
                })),
                wishes: (wishes.data ?? []).map((w) => ({
                    id: w.id,
                    name: w.name,
                    price: Number(w.price),
                    room_id: w.room_id,
                    created_on: w.created_on,
                    decide_on: w.decide_on,
                    status: w.status,
                })),
                hourlyRate: Number(user.user_metadata.hourlyRate) || null,
                needsMigration: !extended,
            }
        },
        async saveRoom(room) {
            check(await db.from('rooms').upsert({ ...room, owner_id: user.id }))
        },
        async deleteRoom(id) {
            check(await db.from('items').delete().eq('room_id', id))
            check(await db.from('rooms').delete().eq('id', id))
        },
        async saveItem({ uses, warranty_months, ...base }) {
            check(
                await db
                    .from('items')
                    .upsert(
                        extended ? { ...base, uses, warranty_months } : base
                    )
            )
        },
        async deleteItem(id) {
            check(await db.from('items').delete().eq('id', id))
        },
        async saveWish(wish) {
            check(
                await db.from('wishes').upsert({ ...wish, owner_id: user.id })
            )
        },
        async setHourlyRate(hourlyRate) {
            check(await db.auth.updateUser({ data: { hourlyRate } }))
        },
    }
}
