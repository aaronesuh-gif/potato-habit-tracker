import { useEffect, useRef, useState, type ReactNode } from 'react'
import rough from 'roughjs'

type Props = {
  children: ReactNode
  fill?: string
  className?: string
}

/** Card with a wobbly rough.js outline and a hard offset shadow. */
export default function DoodleCard({ children, fill = '#FFFDF8', className = '' }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(() => setSize({ w: el.offsetWidth, h: el.offsetHeight }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    const svg = svgRef.current
    if (!svg || !size.w) return
    while (svg.firstChild) svg.removeChild(svg.firstChild)
    const rc = rough.svg(svg)
    // seed from size so the wobble is stable between renders
    svg.appendChild(
      rc.rectangle(3, 3, size.w - 8, size.h - 8, {
        stroke: '#2B2118',
        strokeWidth: 2,
        roughness: 1.1,
        fill,
        fillStyle: 'solid',
        seed: Math.round(size.w + size.h),
      }),
    )
  }, [size, fill])

  return (
    <div
      ref={ref}
      className={`relative rounded-2xl ${className}`}
      style={{ boxShadow: '3px 3px 0 #2B2118' }}
    >
      <svg ref={svgRef} className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden />
      <div className="relative p-4">{children}</div>
    </div>
  )
}
