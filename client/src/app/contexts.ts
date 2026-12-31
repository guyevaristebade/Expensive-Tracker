import type { Session } from '@supabase/supabase-js'
import { createContext, useContext } from 'react'
import type { HomeData, Item, Room, Wish } from '../domain/types'

export interface AuthValue {
    session: Session | null
    loading: boolean
    /** Essai sans compte, enregistré sur l'appareil. */
    trial: boolean
    startTrial: () => void
    leave: () => Promise<void>
}
export const AuthContext = createContext<AuthValue | null>(null)

export type Notify = (message: string, kind?: 'ok' | 'error') => void
export const ToastContext = createContext<Notify | null>(null)

export interface HomeValue extends HomeData {
    loading: boolean
    error: string | null
    needsMigration: boolean
    today: string
    reload: () => void
    /** Chaque action répond true si l'enregistrement a réussi. */
    saveRoom: (room: Room) => Promise<boolean>
    deleteRoom: (id: string) => Promise<boolean>
    saveItem: (item: Item) => Promise<boolean>
    deleteItem: (id: string) => Promise<boolean>
    saveWish: (wish: Wish) => Promise<boolean>
    setHourlyRate: (rate: number | null) => Promise<boolean>
}
export const HomeContext = createContext<HomeValue | null>(null)

const must = <T>(value: T | null, name: string): T => {
    if (value === null)
        throw new Error(`${name} utilisé hors de son fournisseur`)
    return value
}
export const useAuth = () => must(useContext(AuthContext), 'useAuth')
export const useToast = () => must(useContext(ToastContext), 'useToast')
export const useHome = () => must(useContext(HomeContext), 'useHome')
