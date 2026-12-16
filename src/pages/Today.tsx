import DoodleCard from '../components/DoodleCard'
import PotatoAvatar from '../components/PotatoAvatar'
import { useAuth } from '../hooks/useAuth'

// Placeholder until Phase 5. Log out lives here temporarily; it moves to the Me page in Phase 7.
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
      <button onClick={signOut}
        className="w-full rounded-xl border-2 border-ink bg-white py-3 font-heading text-2xl shadow-hard">
        Log out
      </button>
    </main>
  )
}
