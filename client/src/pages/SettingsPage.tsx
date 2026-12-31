import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth, useHome, useToast } from '../app/contexts'
import { isPreview } from '../app/mode'
import { ConfirmButton } from '../components/ConfirmButton'
import { Field } from '../components/Field'
import { Page } from '../components/Page'
import { demoHome, emptyHome } from '../data/demo'
import { saveLocalHome } from '../data/repository'
import { toCsv } from '../domain/csv'
import { toNumber } from '../domain/format'
import { supabase } from '../lib/supabase'

export const SettingsPage = () => {
    const { session, trial, leave } = useAuth()
    const { hourlyRate, setHourlyRate, items, rooms, reload } = useHome()
    const notify = useToast()
    const navigate = useNavigate()
    const [rate, setRate] = useState(
        hourlyRate ? String(hourlyRate).replace('.', ',') : ''
    )
    const [rateError, setRateError] = useState('')

    const saveRate = async (e: React.FormEvent) => {
        e.preventDefault()
        const n = rate.trim() ? toNumber(rate) : null
        if (rate.trim() && !n)
            return setRateError(
                'Entrez un montant supérieur à 0, par exemple 12,50.'
            )
        if (await setHourlyRate(n)) notify('Salaire horaire enregistré')
    }
    const csv = () => toCsv(items, rooms)
    const download = () => {
        const url = URL.createObjectURL(
            new Blob(['\ufeff', csv()], { type: 'text/csv;charset=utf-8' })
        )
        Object.assign(document.createElement('a'), {
            href: url,
            download: 'mes-achats.csv',
        }).click()
        setTimeout(() => URL.revokeObjectURL(url), 1000)
    }
    const copy = async () => {
        try {
            await navigator.clipboard.writeText(csv())
            notify('Achats copiés, collez-les dans un tableur')
        } catch {
            notify('Copie impossible dans ce navigateur', 'error')
        }
    }
    const reset = (home: ReturnType<typeof emptyHome>) => {
        saveLocalHome(home)
        reload()
        navigate('/dashboard')
    }

    return (
        <Page title="Réglages">
            <div className="max-w-xl space-y-12">
                <form onSubmit={saveRate} className="space-y-3" noValidate>
                    <h2 className="text-2xl font-extrabold">
                        Votre heure de travail
                    </h2>
                    <Field
                        label="Salaire net par heure, en euros"
                        inputMode="decimal"
                        value={rate}
                        error={rateError}
                        placeholder="12,50"
                        hint="Les prix s’affichent alors aussi en temps de travail. Laissez vide pour arrêter."
                        onChange={(e) => {
                            setRate(e.target.value)
                            setRateError('')
                        }}
                    />
                    <button className="btn btn-lamp">Enregistrer</button>
                </form>

                {session && (
                    <AccountForms
                        name={
                            (session.user.user_metadata
                                .displayName as string) ?? ''
                        }
                    />
                )}

                <section className="space-y-3">
                    <h2 className="text-2xl font-extrabold">Vos données</h2>
                    <div className="flex flex-wrap gap-2">
                        {!isPreview && (
                            <button
                                className="btn btn-ink"
                                onClick={download}
                                disabled={!items.length}
                            >
                                Télécharger en CSV
                            </button>
                        )}
                        <button
                            className="btn btn-line"
                            onClick={copy}
                            disabled={!items.length}
                        >
                            Copier pour un tableur
                        </button>
                    </div>
                </section>

                {trial && (
                    <section className="space-y-3">
                        <h2 className="text-2xl font-extrabold">Mode essai</h2>
                        <p className="text-soft">
                            Ces données restent sur cet appareil. Videz la
                            maison d’exemple pour commencer la vôtre.
                        </p>
                        <ConfirmButton
                            label="Vider la maison"
                            confirm="Confirmer : tout effacer"
                            onConfirm={() => reset(emptyHome())}
                        />
                        <ConfirmButton
                            label="Remettre la maison d’exemple"
                            confirm="Confirmer : remplacer mes données"
                            onConfirm={() => reset(demoHome())}
                        />
                    </section>
                )}

                <button
                    className="btn btn-line"
                    onClick={async () => {
                        await leave()
                        navigate('/')
                    }}
                >
                    {session ? 'Se déconnecter' : 'Quitter l’essai'}
                </button>
            </div>
        </Page>
    )
}

const AccountForms = ({ name }: { name: string }) => {
    const notify = useToast()
    const [displayName, setDisplayName] = useState(name)
    const [password, setPassword] = useState('')
    const update = async (
        data: { password?: string; data?: { displayName: string } },
        done: string
    ) => {
        const { error } = await supabase!.auth.updateUser(data)
        notify(error ? error.message : done, error ? 'error' : 'ok')
        return !error
    }
    return (
        <section className="space-y-6">
            <h2 className="text-2xl font-extrabold">Votre compte</h2>
            <form
                className="space-y-3"
                onSubmit={(e) => {
                    e.preventDefault()
                    void update(
                        { data: { displayName: displayName.trim() } },
                        'Nom enregistré'
                    )
                }}
            >
                <Field
                    label="Nom"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    autoComplete="name"
                />
                <button className="btn btn-lamp" disabled={!displayName.trim()}>
                    Enregistrer le nom
                </button>
            </form>
            <form
                className="space-y-3"
                onSubmit={async (e) => {
                    e.preventDefault()
                    if (await update({ password }, 'Mot de passe modifié'))
                        setPassword('')
                }}
            >
                <Field
                    label="Nouveau mot de passe"
                    type="password"
                    minLength={8}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="new-password"
                    hint="8 caractères minimum."
                />
                <button className="btn btn-lamp">
                    Modifier le mot de passe
                </button>
            </form>
        </section>
    )
}
