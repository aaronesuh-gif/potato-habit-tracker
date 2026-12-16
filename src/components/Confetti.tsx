import { useEffect, useMemo, useState } from 'react'

const COLORS = ['#F28C38', '#7FB77E', '#D9A85B', '#7A9CC6', '#E5636B', '#F2D45C']

/** One-shot confetti burst. Removes itself after ~2 seconds. */
export default function Confetti({ burstKey }: { burstKey: number }) {
  const [visible, setVisible] = useState(true)
  useEffect(() => {
    setVisible(true)
    const t = setTimeout(() => setVisible(false), 2200)
    return () => clearTimeout(t)
  }, [burstKey])

  const pieces = useMemo(
    () => Array.from({ length: 36 }, (_, i) => ({
      left: Math.random() * 100,
      dx: (Math.random() - 0.5) * 160,
      rot: 360 + Math.random() * 540,
      delay: Math.random() * 300,
      dur: 1100 + Math.random() * 900,
      color: COLORS[i % COLORS.length],
      w: 6 + Math.random() * 6,
    })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [burstKey],
  )
  if (!visible) return null
  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden>
      {pieces.map((p, i) => (
        <span key={i} className="absolute top-0 block rounded-[2px] border border-ink/40"
          style={{
            left: `${p.left}%`, width: p.w, height: p.w * 1.6, background: p.color,
            ['--dx' as string]: `${p.dx}px`, ['--rot' as string]: `${p.rot}deg`,
            animation: `confettiFall ${p.dur}ms ${p.delay}ms ease-in forwards`,
          }} />
      ))}
    </div>
  )
}
