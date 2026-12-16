import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import DoodleCard from '../components/DoodleCard'
import { useAuth } from '../hooks/useAuth'

/** Landing page for the link in Supabase's reset email (user is auto signed-in by the link). */
export default function ResetPassword() {
  const { session, loading, updatePassword } = useAuth()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [err, setErr] = useState('')

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (password.length < 6) return setErr('At least 6 characters')
    const error = await updatePassword(password)
    if (error) setErr(error)
    else navigate('/', { replace: true })
  }

  return (
    <main className="mx-auto max-w-[430px] p-5 pt-16">
      <h1 className="mb-4 text-4xl">New password</h1>
      <DoodleCard>
        {!loading && !session ? (
          <p>This reset link is invalid or expired. Request a new one from the login page.</p>
        ) : (
          <form onSubmit={onSubmit} className="space-y-3">
            <label htmlFor="pw" className="block font-bold">Choose a new password</label>
            <input id="pw" type="password" autoComplete="new-password" value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border-2 border-ink bg-[#FAF6EC] px-3 py-3" />
            {err && <p className="font-heading text-lg text-[#B5483A]" role="alert">{err}</p>}
            <button className="w-full rounded-xl border-2 border-ink bg-tan py-3 font-heading text-2xl shadow-hard">
              Save password
            </button>
          </form>
        )}
      </DoodleCard>
    </main>
  )
}
