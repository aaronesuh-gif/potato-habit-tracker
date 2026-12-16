import { useState, type FormEvent } from 'react'
import { Navigate } from 'react-router-dom'
import DoodleCard from '../components/DoodleCard'
import PotatoAvatar from '../components/PotatoAvatar'
import { useAuth } from '../hooks/useAuth'
import { supabaseConfigured } from '../lib/supabase'

type Mode = 'login' | 'signup' | 'forgot'

const inputCls =
  'w-full rounded-xl border-2 border-ink bg-[#FAF6EC] px-3 py-3 text-base outline-none focus:ring-2 focus:ring-tan'
const errCls = 'mt-1 font-heading text-lg text-[#B5483A]'

export default function Login() {
  const { session, signIn, signUp, resetPassword } = useAuth()
  const [mode, setMode] = useState<Mode>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [emailErr, setEmailErr] = useState('')
  const [passErr, setPassErr] = useState('')
  const [info, setInfo] = useState('')
  const [busy, setBusy] = useState(false)

  if (session) return <Navigate to="/" replace />

  const switchMode = (m: Mode) => {
    setMode(m)
    setEmailErr('')
    setPassErr('')
    setInfo('')
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setEmailErr('')
    setPassErr('')
    setInfo('')
    if (!/^\S+@\S+\.\S+$/.test(email)) return setEmailErr('Enter a valid email')
    if (mode !== 'forgot' && password.length < 6) return setPassErr('At least 6 characters')
    if (!supabaseConfigured) return setPassErr('Supabase is not configured (see .env)')

    setBusy(true)
    if (mode === 'forgot') {
      const err = await resetPassword(email)
      err ? setEmailErr(err) : setInfo('Check your email for a reset link.')
    } else if (mode === 'signup') {
      const err = await signUp(email, password)
      if (err) setPassErr(err)
      else setInfo('Account created! If asked, confirm your email, then log in.')
    } else {
      const err = await signIn(email, password)
      if (err) setPassErr(err)
    }
    setBusy(false)
  }

  const title = { login: 'Log in', signup: 'Create account', forgot: 'Send reset link' }[mode]

  return (
    <main className="mx-auto flex min-h-screen max-w-[430px] flex-col items-center px-5 pb-8 pt-8">
      <PotatoAvatar mood="happy" size={200} />
      <h1 className="mt-2 text-5xl">Potato Streak</h1>
      <p className="mb-5 text-center opacity-80">Little tasks, every day. Keep your potato happy.</p>

      <div className="w-full">
        <DoodleCard>
          <form onSubmit={onSubmit} noValidate className="space-y-4 px-1">
            <div>
              <label htmlFor="email" className="mb-1 block font-bold">Email</label>
              <input id="email" type="email" autoComplete="email" className={inputCls}
                placeholder="you@email.com" value={email} onChange={(e) => setEmail(e.target.value)} />
              {emailErr && <p className={errCls} role="alert">{emailErr}</p>}
            </div>

            {mode !== 'forgot' && (
              <div>
                <label htmlFor="password" className="mb-1 block font-bold">Password</label>
                <input id="password" type="password"
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  className={inputCls} placeholder="••••••••" value={password}
                  onChange={(e) => setPassword(e.target.value)} />
                {passErr && <p className={errCls} role="alert">{passErr}</p>}
                {mode === 'login' && (
                  <button type="button" onClick={() => switchMode('forgot')}
                    className="mt-2 block ml-auto text-sm font-bold underline opacity-80">
                    Forgot password?
                  </button>
                )}
              </div>
            )}

            {info && <p className="font-heading text-xl text-[#3F7A3E]" role="status">{info}</p>}

            <button type="submit" disabled={busy}
              className="w-full rounded-xl border-2 border-ink bg-tan py-3 font-heading text-2xl shadow-hard active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:opacity-60">
              {busy ? '...' : title}
            </button>
          </form>
        </DoodleCard>
      </div>

      <p className="mt-5">
        {mode === 'login' ? (
          <>New here?{' '}
            <button className="font-bold underline" onClick={() => switchMode('signup')}>Create an account</button></>
        ) : (
          <button className="font-bold underline" onClick={() => switchMode('login')}>Back to log in</button>
        )}
      </p>
    </main>
  )
}
