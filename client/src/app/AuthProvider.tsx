import type { Session } from '@supabase/supabase-js'
import { useEffect, useState, type ReactNode } from 'react'
import { read, write } from '../lib/storage'
import { supabase } from '../lib/supabase'
import { AuthContext } from './contexts'

const TRIAL = 'expensive-tracker:mode-essai'

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [session, setSession] = useState<Session | null>(null)
    const [loading, setLoading] = useState(supabase !== null)
    const [trial, setTrialState] = useState(() => read<boolean>(TRIAL) === true)

    const setTrial = (on: boolean) => {
        write(TRIAL, on)
        setTrialState(on)
    }

    useEffect(() => {
        if (!supabase) return
        // Émet aussi la session initiale à l'abonnement.
        const { data } = supabase.auth.onAuthStateChange((_event, next) => {
            setSession((prev) =>
                prev?.user.id === next?.user.id &&
                prev?.access_token === next?.access_token
                    ? prev
                    : next
            )
            setLoading(false)
        })
        return () => data.subscription.unsubscribe()
    }, [])

    return (
        <AuthContext
            value={{
                session,
                loading,
                trial: trial && !session,
                startTrial: () => setTrial(true),
                leave: async () => {
                    if (session) await supabase?.auth.signOut()
                    setTrial(false)
                },
            }}
        >
            {children}
        </AuthContext>
    )
}
