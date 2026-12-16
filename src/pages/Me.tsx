import { Link } from 'react-router-dom'
import DoodleCard from '../components/DoodleCard'
import PotatoAvatar from '../components/PotatoAvatar'
import XpBar from '../components/XpBar'
import { useAuth } from '../hooks/useAuth'
import { useStats } from '../hooks/useStats'

// Stats + links for now. The settings (streak rule, week start, time zone, name) come in Phase 7.
export default function Me() {
  const { user, signOut } = useAuth()
  const { profile, stats, isLoading } = useStats()
  if (isLoading || !stats || !profile) return <p className="p-6 text-center font-heading text-2xl">Loading...</p>

  return (
    <main className="space-y-4 p-4">
      <h1 className="text-4xl">Me</h1>
      <DoodleCard>
        <div className="flex items-center gap-3">
          <PotatoAvatar mood={stats.mood.image} size={110} />
          <div className="min-w-0">
            <h2 className="truncate text-3xl">{profile.display_name || user?.email?.split('@')[0]}</h2>
            <p className="font-heading text-2xl">Level {stats.level.level}</p>
            <p className="text-sm opacity-70">{stats.xp} XP total</p>
          </div>
        </div>
        <div className="mt-3 space-y-1">
          <XpBar progress={stats.level.progress} />
          <p className="text-right text-xs opacity-70">{stats.level.xpIntoLevel} / {stats.level.xpForNext} XP to level {stats.level.level + 1}</p>
        </div>
      </DoodleCard>

      <div className="grid grid-cols-2 gap-3">
        <DoodleCard fill="#FFF0E6"><p className="font-heading text-3xl leading-none">🔥 {stats.streaks.current}</p><p className="text-sm opacity-70">current streak</p></DoodleCard>
        <DoodleCard fill="#FFFDF8"><p className="font-heading text-3xl leading-none">🏆 {stats.streaks.longest}</p><p className="text-sm opacity-70">longest streak</p></DoodleCard>
      </div>

      <Link to="/tasks" className="block w-full rounded-xl border-2 border-ink bg-tan py-3 text-center font-heading text-2xl shadow-hard">
        Manage tasks
      </Link>
      <button onClick={signOut} className="w-full rounded-xl border-2 border-ink bg-white py-3 font-heading text-2xl shadow-hard">
        Log out
      </button>
    </main>
  )
}
