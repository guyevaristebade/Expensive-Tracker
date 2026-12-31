import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../app/contexts'
import { Field } from '../components/Field'
import { supabase } from '../lib/supabase'

const ERRORS: Record<string, string> = {
    invalid_credentials: 'Email ou mot de passe incorrect.',
    email_not_confirmed:
        'Confirmez d’abord votre adresse avec le lien reçu par email.',
    user_already_exists:
        'Un compte existe déjà avec cet email. Connectez-vous.',
    weak_password: 'Choisissez un mot de passe plus long ou plus varié.',
    over_email_send_rate_limit:
        'Trop d’essais. Réessayez dans quelques minutes.',
}

export const AuthPage = () => {
    const { session, startTrial } = useAuth()
    const navigate = useNavigate()
    const [mode, setMode] = useState<'login' | 'register'>('login')
    const [form, setForm] = useState({ name: '', email: '', password: '' })
    const [message, setMessage] = useState<{
        text: string
        ok?: boolean
    } | null>(null)
    const [busy, setBusy] = useState(false)
    if (session) return <Navigate to="/dashboard" replace />
    const isNew = mode === 'register'
    const set = (key: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
        setForm((f) => ({ ...f, [key]: e.target.value }))

    const submit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!supabase) return
        setBusy(true)
        setMessage(null)
        const { email, password } = form
        try {
            const { data, error } = isNew
                ? await supabase.auth.signUp({
                      email,
                      password,
                      options: { data: { displayName: form.name.trim() } },
                  })
                : await supabase.auth.signInWithPassword({ email, password })
            if (error)
                setMessage({
                    text:
                        ERRORS[error.code ?? ''] ??
                        (error.name === 'AuthRetryableFetchError'
                            ? 'Le serveur ne répond pas. Vous pouvez essayer sans compte en attendant.'
                            : error.message),
                })
            else if (!data.session)
                setMessage({
                    ok: true,
                    text: `Compte créé. Ouvrez le lien envoyé à ${email} pour l’activer.`,
                })
        } finally {
            setBusy(false)
        }
    }

    return (
        <main className="min-h-dvh bg-sky px-5 py-6">
            <Link to="/" className="font-display text-xl font-extrabold">
                Expensive Tracker
            </Link>
            <div className="mx-auto mt-10 max-w-md">
                <h1 className="text-4xl font-extrabold">
                    {isNew ? 'Créez votre maison' : 'Rentrez chez vous'}
                </h1>
                {supabase ? (
                    <form
                        onSubmit={submit}
                        className="mt-6 space-y-4 rounded-2xl bg-white p-6"
                    >
                        {isNew && (
                            <Field
                                label="Nom"
                                value={form.name}
                                onChange={set('name')}
                                autoComplete="name"
                                required
                            />
                        )}
                        <Field
                            label="Email"
                            type="email"
                            value={form.email}
                            onChange={set('email')}
                            autoComplete="email"
                            required
                        />
                        <Field
                            label="Mot de passe"
                            type="password"
                            value={form.password}
                            onChange={set('password')}
                            autoComplete={
                                isNew ? 'new-password' : 'current-password'
                            }
                            minLength={isNew ? 8 : undefined}
                            hint={isNew ? '8 caractères minimum.' : undefined}
                            required
                        />
                        {message && (
                            <p
                                role="alert"
                                className={`font-semibold ${message.ok ? 'text-[#1f6b45]' : 'text-berry'}`}
                            >
                                {message.text}
                            </p>
                        )}
                        <button className="btn btn-lamp w-full" disabled={busy}>
                            {isNew ? 'Créer mon compte' : 'Se connecter'}
                        </button>
                        <button
                            type="button"
                            className="min-h-11 w-full font-semibold underline underline-offset-4"
                            onClick={() => {
                                setMode(isNew ? 'login' : 'register')
                                setMessage(null)
                            }}
                        >
                            {isNew ? 'J’ai déjà un compte' : 'Créer un compte'}
                        </button>
                    </form>
                ) : (
                    <p className="mt-4 text-lg">
                        Les comptes ne sont pas disponibles ici. L’essai, lui,
                        marche entièrement : vos données restent sur cet
                        appareil.
                    </p>
                )}
                <button
                    className="btn btn-ink mt-4 w-full"
                    onClick={() => {
                        startTrial()
                        navigate('/dashboard')
                    }}
                >
                    Essayer sans compte
                </button>
            </div>
        </main>
    )
}
