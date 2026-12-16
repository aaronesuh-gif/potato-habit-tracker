import { useEffect, useRef } from 'react'
import rough from 'roughjs'

/** A wobbly hand-drawn circle used to mark today on the calendar. */
export default function RoughCircle({ size, color = '#F28C38' }: { size: number; color?: string }) {
  const ref = useRef<SVGSVGElement>(null)
  useEffect(() => {
    const svg = ref.current
    if (!svg) return
    while (svg.firstChild) svg.removeChild(svg.firstChild)
    svg.appendChild(
      rough.svg(svg).ellipse(size / 2, size / 2, size - 6, size - 6, {
        stroke: color, strokeWidth: 2.4, roughness: 1.6, seed: 7, fill: 'none',
      }),
    )
  }, [size, color])
  return <svg ref={ref} width={size} height={size} className="pointer-events-none absolute inset-0" aria-hidden />
}
