import { createClient, type Session } from '@supabase/supabase-js'
import { useEffect, useState, type FormEvent } from 'react'
import App from './App'
import { Action, field, Panel } from './ui'

export const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY)

export default function AuthGate() {
  const [session, setSession] = useState<Session | null>()
  const [signup, setSignup] = useState(false)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next))
    return () => data.subscription.unsubscribe()
  }, [])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    if (signup && form.get('password') !== form.get('confirm')) return setMessage('Passwords do not match.')
    const credentials = { email: String(form.get('email')), password: String(form.get('password')) }
    setBusy(true)
    setMessage('')
    const { data, error } = signup
      ? await supabase.auth.signUp({ ...credentials, options: { data: { name: String(form.get('name')).trim() } } })
      : await supabase.auth.signInWithPassword(credentials)
    setBusy(false)
    if (error) setMessage(error.message)
    else if (!data.session) setMessage('Check your email to confirm your account, then log in.')
  }

  if (session === undefined) return <p role="status" className="grid min-h-screen place-items-center text-muted">Loading…</p>

  if (session) return <>
    <App key={session.user.id} name={session.user.user_metadata.name || session.user.email?.split('@')[0] || 'User'} email={session.user.email ?? ''} saved={session.user.user_metadata.prefs}/>
  </>

  return <main className="grid min-h-screen place-items-center px-4 py-10">
    <div className="w-full max-w-sm animate-enter">
      <Panel>
        <form key={String(signup)} onSubmit={submit} className="grid gap-4 p-6">
          <div className="flex items-center justify-center gap-2 text-xl font-semibold">
            <span className="grid size-11 place-items-center rounded-full bg-brand text-on-brand"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 5h6.2a7 7 0 1 1 0 14H6v-4h5.9a3 3 0 1 0 0-6H6z" fill="currentColor"/><path d="M3 11h6v2H3z" fill="#cfe4ff"/></svg></span>
            Duelie
          </div>
          <h1 className="text-center text-[28px] font-bold tracking-tight">{signup ? 'Create your account' : 'Log in'}</h1>
          {signup && <label className="grid gap-1 font-medium">Username<input name="name" required pattern=".*\S.*" maxLength={40} autoComplete="username" className={field}/></label>}
          <label className="grid gap-1 font-medium">Email<input name="email" type="email" required autoComplete="email" className={field}/></label>
          <label className="grid gap-1 font-medium">Password<input name="password" type="password" required minLength={signup ? 10 : undefined} autoComplete={signup ? 'new-password' : 'current-password'} className={field}/>{signup && <span className="text-xs font-normal text-muted">At least 10 characters.</span>}</label>
          {signup && <label className="grid gap-1 font-medium">Confirm password<input name="confirm" type="password" required autoComplete="new-password" className={field}/></label>}
          {message && <p role="alert" className="rounded-lg bg-canvas p-3">{message}</p>}
          <Action primary type="submit" disabled={busy}>{busy ? 'Please wait…' : signup ? 'Sign up' : 'Log in'}</Action>
          <button type="button" disabled={busy} onClick={() => { setSignup(!signup); setMessage('') }} className="min-h-11 font-semibold text-accent">{signup ? 'I already have an account' : 'Create an account'}</button>
        </form>
      </Panel>
    </div>
  </main>
}
