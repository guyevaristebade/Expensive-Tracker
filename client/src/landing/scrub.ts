import { useEffect, useRef } from 'react'

export type Keys = [at: number, value: number][]

export const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n))
const ease = (t: number) => t * t * (3 - 2 * t)

/** Valeur d'une piste à l'instant p, entre deux repères. */
export const track = (p: number, keys: Keys) => {
    if (p <= keys[0][0]) return keys[0][1]
    for (let i = 1; i < keys.length; i++) {
        const [b, vb] = keys[i]
        if (p <= b) {
            const [a, va] = keys[i - 1]
            return va + (vb - va) * ease((p - a) / (b - a))
        }
    }
    return keys[keys.length - 1][1]
}

const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16))

export const colorTrack = (p: number, keys: [number, string][]) =>
    `rgb(${[0, 1, 2]
        .map((c) =>
            Math.round(
                track(
                    p,
                    keys.map(([at, v]) => [at, hex(v)[c]])
                )
            )
        )
        .join(' ')})`

/**
 * Relie la position de défilement d'une section à `draw(p)`, p de 0 à 1.
 * Écrit directement dans le DOM, une fois par image, sans re-rendu React.
 */
export const useScrub = <T extends HTMLElement>(
    draw: (p: number, root: T) => void,
    enabled = true
) => {
    const ref = useRef<T>(null)
    useEffect(() => {
        const root = ref.current
        if (!root || !enabled) return
        let frame = 0
        let shown = -1
        const target = () => {
            const box = root.getBoundingClientRect()
            return clamp(-box.top / Math.max(1, box.height - innerHeight))
        }
        const tick = () => {
            const goal = target()
            const next = shown < 0 ? goal : shown + (goal - shown) * 0.16
            const done = Math.abs(goal - next) < 0.0004
            shown = done ? goal : next
            draw(shown, root)
            frame = done ? 0 : requestAnimationFrame(tick)
        }
        const wake = () => {
            if (!frame) frame = requestAnimationFrame(tick)
        }
        tick()
        addEventListener('scroll', wake, { passive: true })
        addEventListener('resize', wake)
        return () => {
            cancelAnimationFrame(frame)
            removeEventListener('scroll', wake)
            removeEventListener('resize', wake)
        }
    }, [draw, enabled])
    return ref
}
