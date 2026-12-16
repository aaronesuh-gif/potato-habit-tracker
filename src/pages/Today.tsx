import { Link } from 'react-router-dom'
import DoodleCard from '../components/DoodleCard'
import PotatoAvatar from '../components/PotatoAvatar'
import { useAuth } from '../hooks/useAuth'

// Placeholder until Phase 5. Manage tasks and Log out live here temporarily; they move to the Me page in Phase 7.
export default function Today() {
  const { user, signOut } = useAuth()
  return (
    <main className="mx-auto max-w-[430px] space-y-4 p-4">
      <h1 className="text-4xl">Today</h1>
      <DoodleCard>
        <div className="flex items-center gap-4">
          <PotatoAvatar mood="happy" size={110} />
          <div>
            <h2 className="text-2xl">Logged in!</h2>
            <p className="break-all text-sm opacity-80">{user?.email}</p>
          </div>
        </div>
      </DoodleCard>
      <Link to="/tasks"
        className="block w-full rounded-xl border-2 border-ink bg-tan py-3 text-center font-heading text-2xl shadow-hard">
        Manage tasks
      </Link>
      <button onClick={signOut}
        className="w-full rounded-xl border-2 border-ink bg-white py-3 font-heading text-2xl shadow-hard">
        Log out
      </button>
    </main>
  )
}
