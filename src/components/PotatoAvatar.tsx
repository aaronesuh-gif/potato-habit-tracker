import { useEffect, useState } from 'react'
import happy from '../assets/potato/happy.png'
import sad from '../assets/potato/sad.png'
import flower from '../assets/potato/flower.png'
import christmas from '../assets/potato/christmas.png'

const IMAGES = { happy, sad, flower, christmas }
export type PotatoMood = keyof typeof IMAGES

type Props = { mood: PotatoMood; size?: number; bounceKey?: number; className?: string }

/** Shows the potato for a mood, with a short cross-fade when it changes. */
export default function PotatoAvatar({ mood, size = 140, bounceKey = 0, className = '' }: Props) {
  const [shown, setShown] = useState(mood)
  const [prev, setPrev] = useState<PotatoMood | null>(null)

  useEffect(() => {
    if (mood === shown) return
    setPrev(shown)
    setShown(mood)
    const t = setTimeout(() => setPrev(null), 250)
    return () => clearTimeout(t)
  }, [mood, shown])

  return (
    <div
      key={bounceKey} // changing the key replays the one-shot bounce
      className={`relative shrink-0 ${bounceKey > 0 ? 'potato-bounce' : ''} ${className}`}
      style={{ width: size, height: size }}
    >
      {prev && (
        <img src={IMAGES[prev]} alt="" className="absolute inset-0 w-full h-full object-contain opacity-0 transition-opacity duration-200" />
      )}
      <img
        key={shown}
        src={IMAGES[shown]}
        alt={`Potato is ${shown}`}
        className="absolute inset-0 w-full h-full object-contain"
        style={{ animation: prev ? 'potatoFade 200ms ease-out' : undefined }}
      />
    </div>
  )
}
