import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import DoodleCard from '../components/DoodleCard'
import PotatoAvatar from '../components/PotatoAvatar'
import XpBar from '../components/XpBar'
import { useAuth } from '../hooks/useAuth'
import { useUpdateProfile } from '../hooks/useProfile'
import { useStats } from '../hooks/useStats'

const chip = (on: boolean) =>
  `rounded-xl border-2 border-ink px-3 py-2 font-bold ${on ? 'bg-tan shadow-hard' : 'bg-[#FFFDF8]'}`
const inputCls = 'w-full rounded-xl border-2 border-ink bg-[#FFFDF8] px-3 py-3 outline-none focus:ring-2 focus:ring-tan'

const zones = (): string[] => {
  try { return (Intl as unknown as { supportedValuesOf: (k: string) => string[] }).supportedValuesOf('timeZone') } catch { return [] }
}

export default function Me() {
  const { user, signOut } = useAuth()
  const { profile, stats, isLoading } = useStats()
  const save = useUpdateProfile()
  const [name, setName] = useState('')
  useEffect(() => { if (profile) setName(profile.display_name ?? '') }, [profile?.display_name]) // eslint-disable-line react-hooks/exhaustive-deps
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

      <DoodleCard>
        <h2 className="mb-3 text-3xl">Settings</h2>
        <div className="space-y-4">
          <div>
            <label htmlFor="dn" className="mb-1 block font-bold">Display name</label>
            <input id="dn" className={inputCls} value={name} maxLength={30} placeholder={user?.email?.split('@')[0]}
              onChange={(e) => setName(e.target.value)}
              onBlur={() => name.trim() !== (profile.display_name ?? '') && save.mutate({ display_name: name.trim() || null })} />
          </div>

          <div>
            <p className="mb-1 font-bold">What keeps your streak?</p>
            <div className="grid grid-cols-2 gap-2">
              <button className={chip(profile.streak_rule === 'any')} aria-pressed={profile.streak_rule === 'any'}
                onClick={() => save.mutate({ streak_rule: 'any' })}>Any task</button>
              <button className={chip(profile.streak_rule === 'all')} aria-pressed={profile.streak_rule === 'all'}
                onClick={() => save.mutate({ streak_rule: 'all' })}>All tasks</button>
            </div>
          </div>

          <div>
            <p className="mb-1 font-bold">Week starts on</p>
            <div className="grid grid-cols-2 gap-2">
              <button className={chip(profile.week_starts_on === 1)} aria-pressed={profile.week_starts_on === 1}
                onClick={() => save.mutate({ week_starts_on: 1 })}>Monday</button>
              <button className={chip(profile.week_starts_on === 0)} aria-pressed={profile.week_starts_on === 0}
                onClick={() => save.mutate({ week_starts_on: 0 })}>Sunday</button>
            </div>
          </div>

          <div>
            <label htmlFor="tz" className="mb-1 block font-bold">Time zone</label>
            <select id="tz" className={inputCls} value={profile.timezone}
              onChange={(e) => save.mutate({ timezone: e.target.value })}>
              {[...new Set([profile.timezone, ...zones()])].map((z) => <option key={z} value={z}>{z}</option>)}
            </select>
          </div>
        </div>
      </DoodleCard>

      <Link to="/tasks" className="block w-full rounded-xl border-2 border-ink bg-tan py-3 text-center font-heading text-2xl shadow-hard">
        Manage tasks
      </Link>
      <button onClick={signOut} className="w-full rounded-xl border-2 border-ink bg-white py-3 font-heading text-2xl shadow-hard">
        Log out
      </button>
    </main>
  )
}
