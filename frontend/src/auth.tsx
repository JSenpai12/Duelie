import { createClient, type Session } from '@supabase/supabase-js'
import { useEffect, useState, type FormEvent } from 'react'
import App from './App'
import Landing from './landing'
import AuthBackground from './auth-background'
import { Action, field, Panel } from './ui'

export const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY)

const input = `${field} !min-h-12 text-base`

export default function AuthGate() {
  const [session, setSession] = useState<Session | null>()
  const path = window.location.pathname.replace(/\/+$/, '') || '/'
  const signup = path === '/signup'
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [, setRedirects] = useState(0)

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next))
    return () => data.subscription.unsubscribe()
  }, [])

  // Keeps the address bar matching what is on screen.
  useEffect(() => {
    if (session === undefined) return
    const allowed = session ? ['/dashboard'] : ['/', '/login', '/signup']
    if (allowed.includes(path)) return
    const target = session ? '/dashboard' : path === '/dashboard' ? '/login' : '/'
    window.history.replaceState(null, '', target)
    setRedirects((n) => n + 1)
  }, [session, path])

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

  if (path !== '/login' && path !== '/signup' && path !== '/dashboard') return <Landing />

  return <main className="grid min-h-screen bg-surface lg:grid-cols-[1.1fr_1fr]">
    <AuthBackground />
    <div className="grid place-items-center bg-[radial-gradient(38rem_26rem_at_100%_0%,rgb(0_113_227/0.2),transparent_70%),radial-gradient(34rem_26rem_at_0%_100%,rgb(103_232_249/0.25),transparent_70%)] px-4 py-10">
    <div className="w-full max-w-md animate-enter rounded-2xl shadow-[0_30px_70px_-30px_rgb(0_60_130/0.45)]">
      <Panel>
        <form onSubmit={submit} className="grid gap-5 p-6 sm:p-10">
          <a href="/" className="flex items-center justify-center gap-2 text-xl font-semibold">
            <span className="grid size-11 place-items-center rounded-full bg-brand text-on-brand"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 5h6.2a7 7 0 1 1 0 14H6v-4h5.9a3 3 0 1 0 0-6H6z" fill="currentColor"/><path d="M3 11h6v2H3z" fill="#cfe4ff"/></svg></span>
            Duelie
          </a>
          <h1 className="text-center text-[28px] font-bold tracking-tight">{signup ? 'Create your account' : 'Log in'}</h1>
          {signup && <label className="grid gap-1.5 text-[15px] font-medium">Username<input name="name" required pattern=".*\S.*" maxLength={40} autoComplete="username" className={input}/></label>}
          <label className="grid gap-1.5 text-[15px] font-medium">Email<input name="email" type="email" required autoComplete="email" className={input}/></label>
          <label className="grid gap-1.5 text-[15px] font-medium">Password<input name="password" type="password" required minLength={signup ? 10 : undefined} autoComplete={signup ? 'new-password' : 'current-password'} className={input}/>{signup && <span className="text-xs font-normal text-muted">At least 10 characters.</span>}</label>
          {signup && <label className="grid gap-1.5 text-[15px] font-medium">Confirm password<input name="confirm" type="password" required autoComplete="new-password" className={input}/></label>}
          {message && <p role="alert" className="rounded-lg bg-canvas p-3">{message}</p>}
          <Action primary type="submit" className="!min-h-12 !text-base" disabled={busy}>{busy ? 'Please wait…' : signup ? 'Sign up' : 'Log in'}</Action>
          <a href={signup ? '/login?v=2' : '/signup?v=2'} className="grid min-h-11 place-items-center font-semibold text-accent">{signup ? 'I already have an account' : 'Create an account'}</a>
        </form>
      </Panel>
    </div>
    </div>
  </main>
}
