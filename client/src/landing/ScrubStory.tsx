import { useSyncExternalStore, type ReactNode } from 'react'
import { euros } from '../domain/format'
import { kindOf } from '../domain/objects'
import { Ground, INK, Parcel, Roof } from '../house/House'
import { HouseObject } from '../house/HouseObject'
import { houseLayout, slots } from '../house/layout'
import { clamp, colorTrack, track, useScrub, type Keys } from './scrub'

const ROOMS = [
    {
        name: 'Salon',
        color: '#F2789F',
        items: [
            ['Canapé', 640],
            ['Lampe', 59],
            ['Télé', 429],
        ],
    },
    {
        name: 'Cuisine',
        color: '#F58A3C',
        items: [
            ['Frigo', 520],
            ['Machine à café', 189],
            ['Robot', 249],
        ],
    },
    {
        name: 'Chambre',
        color: '#7C8CF0',
        items: [
            ['Matelas', 390],
            ['Manteau', 145],
        ],
    },
    {
        name: 'Bureau',
        color: '#2FA58B',
        items: [
            ['Chaise', 169],
            ['Ordinateur', 899],
            ['Livres', 72],
        ],
    },
] as { name: string; color: string; items: [string, number][] }[]

const plan = houseLayout(ROOMS.length)
const TOTAL = ROOMS.flatMap((r) => r.items).reduce((t, [, p]) => t + p, 0)
const LIGHT = ROOMS.map((r) => r.items.reduce((t, [, p]) => t + p, 0))
const MAX = Math.max(...LIGHT)

/* Les objets tombent du plus bas étage vers le plus haut, dans cet ordre. */
const DROPS = ROOMS.flatMap((room, r) => {
    const places = slots(plan.cells[r], room.items.length)
    return room.items.map(([name, price], i) => ({ name, price, ...places[i] }))
}).map((d, i, all) => ({ ...d, at: 0.17 + (i / all.length) * 0.19 }))

const kitchen = plan.cells[1]
const mid = kitchen.x + kitchen.w / 2
/* Cadrages : x, y, largeur, hauteur */
const FULL = [0, 0, 420, plan.height]
const CLOSE = [mid - 92, kitchen.y - 16, 184, 136]
const STEP = [plan.step.x - 118, plan.step.y - 122, 184, 148]
const CAMERA = [0, 1, 2, 3].map(
    (i): Keys => [
        [0.4, FULL[i]],
        [0.47, CLOSE[i]],
        [0.62, CLOSE[i]],
        [0.68, STEP[i]],
        [0.83, STEP[i]],
        [0.9, FULL[i]],
    ]
)

/* Chaque légende : [apparaît, pleine, commence à partir, partie] */
const CAPTIONS: {
    on: [number, number, number, number]
    title: string
    text: ReactNode
    card?: boolean
}[] = [
    {
        on: [-1, -0.5, 0.1, 0.14],
        title: 'Votre argent n’a pas disparu. Il est dans le salon.',
        text: 'Rangez vos dépenses par pièce et regardez enfin ce qu’elles sont devenues.',
    },
    {
        on: [0.15, 0.18, 0.37, 0.41],
        title: 'Chaque achat rejoint sa pièce',
        text: (
            <>
                <b data-total className="text-3xl tabular-nums md:text-5xl">
                    0 €
                </b>
                <br />
                de vie, rangés au bon endroit.
            </>
        ),
    },
    {
        on: [0.45, 0.48, 0.6, 0.64],
        card: true,
        title: 'Plus vous l’utilisez, moins elle coûte',
        text: (
            <>
                <b data-cost className="text-3xl tabular-nums md:text-5xl">
                    189 €
                </b>
                <br />
                <span data-uses>le premier café</span>
            </>
        ),
    },
    {
        on: [0.66, 0.69, 0.81, 0.85],
        card: true,
        title: 'Les envies patientent sur le palier',
        text: (
            <>
                <b data-day className="text-3xl tabular-nums md:text-5xl">
                    Jour 1
                </b>
                <br />
                <span data-verdict>
                    Un casque à 229 €. On verra dans 30 jours.
                </span>
            </>
        ),
    },
    {
        on: [0.9, 0.94, 2, 3],
        title: 'Les pièces qui brillent sont celles qui coûtent',
        text: 'Un coup d’œil à la maison suffit pour comprendre votre budget.',
    },
]

const each = (
    root: HTMLElement,
    sel: string,
    fn: (el: HTMLElement, i: number) => void
) => root.querySelectorAll<HTMLElement>(sel).forEach(fn)
const put = (root: HTMLElement, sel: string, text: string) => {
    const el = root.querySelector(sel)
    if (el && el.textContent !== text) el.textContent = text
}

const draw = (p: number, root: HTMLElement) => {
    root.style.setProperty(
        '--sky',
        colorTrack(p, [
            [0, '#A9D3F5'],
            [0.42, '#A9D3F5'],
            [0.68, '#C9BDF2'],
            [0.84, '#C9BDF2'],
            [0.9, '#2E2563'],
        ])
    )
    root.style.setProperty('--on-sky', p > 0.872 ? '#ffffff' : INK)

    root.querySelector('[data-scene]')!.setAttribute(
        'viewBox',
        CAMERA.map((k) => track(p, k).toFixed(2)).join(' ')
    )

    const open = track(p, [
        [0.03, 0],
        [0.15, 1],
    ])
    each(root, '[data-door]', (el, i) => {
        el.style.transform = `scaleX(${1 - open})`
        el.style.transformOrigin = i
            ? `${plan.left + plan.width}px 0`
            : `${plan.left}px 0`
    })

    let spent = 0
    each(root, '[data-drop]', (el, i) => {
        const t = clamp((p - DROPS[i].at) / 0.035)
        const y = -46 * (1 - t) ** 2
        el.style.opacity = String(clamp(t * 3))
        el.style.transform = `translateY(${y}px)`
        spent += DROPS[i].price * t
    })
    put(root, '[data-total]', euros(Math.round(spent)))
    each(root, '[data-tag]', (el, i) => {
        const a = DROPS[i].at
        el.style.opacity = String(
            track(p, [
                [a + 0.025, 0],
                [a + 0.035, 1],
                [0.4, 1],
                [0.44, 0],
            ])
        )
    })

    const uses = Math.round(
        track(p, [
            [0.48, 1],
            [0.61, 360],
        ])
    )
    put(root, '[data-cost]', euros(189 / uses))
    put(
        root,
        '[data-uses]',
        uses === 1 ? 'le premier café' : `par café, au bout de ${uses}`
    )

    const day = Math.round(
        track(p, [
            [0.69, 1],
            [0.79, 30],
        ])
    )
    put(root, '[data-day]', `Jour ${day}`)
    put(
        root,
        '[data-verdict]',
        day < 30
            ? 'Un casque à 229 €. On verra dans 30 jours.'
            : 'Finalement non : 229 € restent chez vous.'
    )
    each(root, '[data-parcel]', (el) => {
        el.style.opacity = String(
            track(p, [
                [0.63, 0],
                [0.66, 1],
                [0.79, 1],
                [0.815, 0],
            ])
        )
        el.style.transform = `translateY(${track(p, [
            [0.79, 0],
            [0.82, -30],
        ])}px)`
    })
    // Le soleil tourne : un tour rapide pendant les 30 jours, puis il se couche.
    const turn = track(p, [
        [0, -38],
        [0.4, 20],
        [0.68, 20],
        [0.8, 740],
        [0.9, 830],
    ])
    each(root, '[data-sun]', (el) => {
        el.style.transform = `rotate(${turn}deg)`
    })
    each(root, '[data-night]', (el) => {
        el.style.opacity = String(
            track(p, [
                [0.86, 0],
                [0.92, 1],
            ])
        )
    })
    each(root, '[data-shade]', (el, i) => {
        el.style.opacity = String(
            track(p, [
                [0.85, 0],
                [0.92, (1 - LIGHT[i] / MAX) * 0.85],
            ])
        )
    })
    each(root, '[data-caption]', (el, i) => {
        const [a, b, c, d] = CAPTIONS[i].on
        const o = track(p, [
            [a, 0],
            [b, 1],
            [c, 1],
            [d, 0],
        ])
        el.style.opacity = String(o)
        el.style.visibility = o < 0.02 ? 'hidden' : 'visible'
    })
}

const Scene = () => (
    <svg
        data-scene
        viewBox={FULL.join(' ')}
        className="block size-full overflow-visible"
        aria-hidden
    >
        <g data-sun style={{ transformOrigin: `210px ${plan.ground}px` }}>
            <circle cx="210" cy={plan.ground - 330} r="24" fill="#FFC93C" />
        </g>
        <g data-night style={{ opacity: 0 }}>
            <path d="M352 6a21 21 0 1 0 20 28 17 17 0 0 1-20-28z" fill="#fff" />
            {[
                [20, 40],
                [70, 8],
                [118, -40],
                [300, -22],
                [410, -60],
                [395, 90],
                [-60, 80],
                [-110, 10],
                [500, 30],
            ].map(([x, y]) => (
                <circle key={x} cx={x} cy={y} r="2" fill="#fff" />
            ))}
        </g>
        <Ground y={plan.ground} />
        <rect
            x={plan.left}
            y={plan.roofBase}
            width={plan.width}
            height={plan.ground - plan.roofBase}
            fill={INK}
        />
        <Roof {...plan} />
        {ROOMS.map((room, i) => {
            const c = plan.cells[i]
            return (
                <g key={room.name}>
                    <rect
                        x={c.x}
                        y={c.y}
                        width={c.w}
                        height={c.h}
                        fill={room.color}
                    />
                    <text
                        x={c.x + 9}
                        y={c.y + 20}
                        className="house-label"
                        fill="#fff"
                        stroke={INK}
                        strokeWidth="3"
                        paintOrder="stroke"
                    >
                        {room.name}
                    </text>
                </g>
            )
        })}
        {DROPS.map((d) => (
            <g key={d.name} data-drop>
                <g transform={`translate(${d.x} ${d.y}) scale(${d.size / 48})`}>
                    <HouseObject kind={kindOf(d.name)} />
                </g>
            </g>
        ))}
        {DROPS.map((d) => (
            <g key={d.name} data-tag>
                <rect
                    x={d.x + 17 - 20}
                    y={d.y - 19}
                    width="40"
                    height="15"
                    rx="3"
                    fill="#fff"
                />
                <text
                    x={d.x + 17}
                    y={d.y - 8}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="700"
                    fill={INK}
                >
                    {euros(d.price)}
                </text>
            </g>
        ))}
        {ROOMS.map((room, i) => {
            const c = plan.cells[i]
            return (
                <rect
                    key={room.name}
                    data-shade
                    x={c.x}
                    y={c.y}
                    width={c.w}
                    height={c.h}
                    fill={INK}
                    style={{ opacity: 0 }}
                />
            )
        })}
        {[0, 1].map((side) => {
            const w = plan.width / 2
            const x = plan.left + side * w
            const h = plan.ground - plan.roofBase - 7
            return (
                <g key={side} data-door>
                    <rect
                        x={x}
                        y={plan.roofBase + 7}
                        width={w}
                        height={h}
                        fill="#fff"
                    />
                    {[0, 1].flatMap((row) =>
                        [0, 1].map((col) => {
                            if (side === 1 && row === 1 && col === 0)
                                return null
                            const wx = x + 24 + col * 66
                            const wy = plan.roofBase + 28 + row * 108
                            return (
                                <g key={`${row}${col}`}>
                                    <rect
                                        x={wx}
                                        y={wy}
                                        width="44"
                                        height="56"
                                        fill="#5B8FC9"
                                        stroke={INK}
                                        strokeWidth="4"
                                    />
                                    <path
                                        d={`M${wx + 22} ${wy}v56M${wx} ${wy + 26}h44`}
                                        stroke={INK}
                                        strokeWidth="3"
                                    />
                                </g>
                            )
                        })
                    )}
                    {side === 1 && (
                        <>
                            <rect
                                x={x + 18}
                                y={plan.ground - 84}
                                width="48"
                                height="84"
                                fill="#C2255C"
                                stroke={INK}
                                strokeWidth="4"
                            />
                            <circle
                                cx={x + 56}
                                cy={plan.ground - 40}
                                r="3.5"
                                fill="#FFC93C"
                            />
                        </>
                    )}
                </g>
            )
        })}
        <g data-parcel style={{ opacity: 0 }}>
            <Parcel {...plan.step} />
        </g>
    </svg>
)

const query = '(prefers-reduced-motion: reduce)'
const useReducedMotion = () =>
    useSyncExternalStore(
        (cb) => {
            const m = matchMedia(query)
            m.addEventListener('change', cb)
            return () => m.removeEventListener('change', cb)
        },
        () => matchMedia(query).matches
    )

export const ScrubStory = ({ actions }: { actions: ReactNode }) => {
    const reduced = useReducedMotion()
    return reduced ? (
        <StillStory actions={actions} />
    ) : (
        <MovingStory actions={actions} />
    )
}

const MovingStory = ({ actions }: { actions: ReactNode }) => {
    const ref = useScrub<HTMLElement>(draw)
    return (
        <section
            ref={ref}
            className="story relative h-[720svh]"
            aria-label="La maison en cinq scènes"
        >
            <div className="story-stage sticky top-0 h-svh overflow-hidden">
                <div className="story-text">
                    {CAPTIONS.map((c, i) => {
                        const Title = i === 0 ? 'h1' : 'h2'
                        return (
                            <div
                                key={c.title}
                                data-caption
                                className={`story-caption ${c.card ? 'story-card' : ''}`}
                                style={{ opacity: i ? 0 : 1 }}
                            >
                                <Title className="display">{c.title}</Title>
                                <p className="mt-3 text-lg leading-snug md:mt-5 md:text-xl">
                                    {c.text}
                                </p>
                                {(i === 0 || i === CAPTIONS.length - 1) && (
                                    <div className="mt-5 md:mt-8">
                                        {actions}
                                    </div>
                                )}
                            </div>
                        )
                    })}
                </div>
                <div className="story-scene">
                    <Scene />
                </div>
            </div>
        </section>
    )
}

/** Sans mouvement : la maison ouverte, puis les scènes à lire. */
const StillStory = ({ actions }: { actions: ReactNode }) => {
    const ref = (el: HTMLElement | null) => {
        if (!el) return
        draw(0.4, el)
        el.querySelector('[data-scene]')!.setAttribute(
            'viewBox',
            FULL.join(' ')
        )
        put(el, '[data-total]', euros(TOTAL))
        put(el, '[data-cost]', euros(189 / 360))
        put(el, '[data-uses]', 'par café, au bout de 360')
        put(el, '[data-day]', '30 jours')
        put(el, '[data-verdict]', 'pour savoir si vous en avez vraiment envie.')
        each(el, '[data-caption]', (c) => c.removeAttribute('style'))
    }
    return (
        <section ref={ref} className="story px-5 pt-24 pb-10">
            <div className="mx-auto grid max-w-6xl items-center gap-8 md:grid-cols-2">
                <div>
                    <h1 className="display">{CAPTIONS[0].title}</h1>
                    <p className="mt-4 text-lg">{CAPTIONS[0].text}</p>
                    <div className="mt-6">{actions}</div>
                </div>
                <div className="overflow-hidden">
                    <Scene />
                </div>
                {CAPTIONS.slice(1).map((c) => (
                    <div key={c.title} data-caption>
                        <h2 className="text-2xl font-extrabold">{c.title}</h2>
                        <p className="mt-2 text-lg">{c.text}</p>
                    </div>
                ))}
            </div>
        </section>
    )
}
