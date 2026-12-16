import DoodleCard from './DoodleCard'

export default function StreakBadge({ streak, best, atRisk }: { streak: number; best: number; atRisk: boolean }) {
  return (
    <DoodleCard fill="#FFF0E6">
      <div className="flex items-center gap-3 !py-0">
        <span className="text-3xl" aria-hidden>🔥</span>
        <div>
          <p className="font-heading text-3xl leading-none">{streak} {streak === 1 ? 'day' : 'days'}</p>
          <p className="text-sm opacity-70">{atRisk ? 'at risk tonight' : `streak · best ${best}`}</p>
        </div>
      </div>
    </DoodleCard>
  )
}
