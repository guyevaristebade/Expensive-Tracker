import {
    useCallback,
    useEffect,
    useMemo,
    useState,
    type ReactNode,
} from 'react'
import { emptyHome } from '../data/demo'
import { cloudRepository, localRepository } from '../data/repository'
import { toDay } from '../domain/format'
import type { HomeData } from '../domain/types'
import { supabase } from '../lib/supabase'
import { HomeContext, useAuth, useToast, type HomeValue } from './contexts'

const put = <T extends { id: string }>(list: T[], x: T) =>
    list.some((y) => y.id === x.id)
        ? list.map((y) => (y.id === x.id ? x : y))
        : [...list, x]

export const HomeProvider = ({ children }: { children: ReactNode }) => {
    const { session } = useAuth()
    const notify = useToast()
    const user = session?.user
    const userId = user?.id
    const [home, setHome] = useState<HomeData>(emptyHome)
    const [state, setState] = useState({
        loading: true,
        error: null as string | null,
        needsMigration: false,
    })
    const [version, setVersion] = useState(0)

    const repo = useMemo(
        () =>
            supabase && user
                ? cloudRepository(supabase, user)
                : localRepository(),
        // Un nouveau jeton ne doit pas recharger la maison : seul l'utilisateur compte.
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [userId, version]
    )

    useEffect(() => {
        let live = true
        repo.load().then(
            ({ needsMigration, ...data }) => {
                if (!live) return
                setHome(data)
                setState({ loading: false, error: null, needsMigration })
            },
            (e: Error) => {
                if (live)
                    setState({
                        loading: false,
                        error: e.message,
                        needsMigration: false,
                    })
            }
        )
        return () => {
            live = false
        }
    }, [repo])

    /** Affiche tout de suite, enregistre ensuite, recharge la vérité en cas d'échec. */
    const run = useCallback(
        async (
            change: (h: HomeData) => HomeData,
            save: () => Promise<void>
        ) => {
            setHome(change)
            try {
                await save()
                return true
            } catch (e) {
                notify(
                    `Rien n’a été enregistré : ${(e as Error).message}`,
                    'error'
                )
                setVersion((v) => v + 1)
                return false
            }
        },
        [notify]
    )

    const value = useMemo<HomeValue>(
        () => ({
            ...home,
            ...state,
            today: toDay(new Date()),
            reload: () => {
                setState((s) => ({ ...s, loading: true, error: null }))
                setVersion((v) => v + 1)
            },
            saveRoom: (r) =>
                run(
                    (h) => ({ ...h, rooms: put(h.rooms, r) }),
                    () => repo.saveRoom(r)
                ),
            deleteRoom: (id) =>
                run(
                    (h) => ({
                        ...h,
                        rooms: h.rooms.filter((r) => r.id !== id),
                        items: h.items.filter((i) => i.room_id !== id),
                        wishes: h.wishes.map((w) =>
                            w.room_id === id ? { ...w, room_id: null } : w
                        ),
                    }),
                    () => repo.deleteRoom(id)
                ),
            saveItem: (i) =>
                run(
                    (h) => ({ ...h, items: put(h.items, i) }),
                    () => repo.saveItem(i)
                ),
            deleteItem: (id) =>
                run(
                    (h) => ({
                        ...h,
                        items: h.items.filter((i) => i.id !== id),
                    }),
                    () => repo.deleteItem(id)
                ),
            saveWish: (w) =>
                run(
                    (h) => ({ ...h, wishes: put(h.wishes, w) }),
                    () => repo.saveWish(w)
                ),
            setHourlyRate: (hourlyRate) =>
                run(
                    (h) => ({ ...h, hourlyRate }),
                    () => repo.setHourlyRate(hourlyRate)
                ),
        }),
        [home, state, repo, run]
    )

    return <HomeContext value={value}>{children}</HomeContext>
}
