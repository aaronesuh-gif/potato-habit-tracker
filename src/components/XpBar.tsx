export default function XpBar({ progress, color = '#D9A85B' }: { progress: number; color?: string }) {
  const pct = Math.min(100, Math.max(0, progress * 100))
  return (
    <div className="h-3.5 w-full overflow-hidden rounded-full border-2 border-ink bg-white" role="progressbar"
      aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)}>
      <div className="h-full rounded-full transition-[width] duration-300" style={{ width: `${pct}%`, background: color }} />
    </div>
  )
}
