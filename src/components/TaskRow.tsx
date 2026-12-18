import { useState } from 'react'
import DoodleCard from './DoodleCard'
import { categoryLabel, repeatLabel, type Task } from '../lib/types'

type Props = {
  task: Task
  done: boolean
  onToggle: () => void
  weekly?: { done: number; target: number }
  overdue?: boolean
}

export default function TaskRow({ task, done, onToggle, weekly, overdue }: Props) {
  const [floatKey, setFloatKey] = useState(0)

  function click() {
    if (!done) setFloatKey((k) => k + 1) // floating +XP only when checking, not unchecking
    onToggle()
  }

  return (
    <li className="relative">
      <DoodleCard fill={done ? '#EAF4E8' : '#FFFDF8'}>
        <div className="flex items-center gap-3">
          <button onClick={click} aria-pressed={done} aria-label={`${done ? 'Uncheck' : 'Check off'} ${task.title}`}
            className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-ink"
            style={{ background: done ? '#7FB77E' : '#FFFDF8' }}>
            {done && (
              <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="#2B2118" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path className="scribble" d="M5 12.5 L10 17.5 L19.5 6.5" />
              </svg>
            )}
          </button>

          <div className="min-w-0 flex-1">
            <p className={`truncate text-lg font-bold ${done ? 'line-through opacity-60' : ''}`}>
              {task.emoji ? `${task.emoji} ` : ''}{task.title}
            </p>
            {weekly ? (
              <div className="flex items-center gap-2 text-sm opacity-80">
                <span className="h-2.5 w-16 overflow-hidden rounded-full border-2 border-ink bg-white">
                  <span className="block h-full bg-streak" style={{ width: `${Math.min(100, (weekly.done / weekly.target) * 100)}%` }} />
                </span>
                {weekly.done} of {weekly.target} this week
              </div>
            ) : (
              <p className={`truncate text-sm ${overdue ? 'font-bold text-[#B5483A]' : 'opacity-70'}`}>
                {categoryLabel(task.category)} · {overdue ? 'overdue, ' : ''}{repeatLabel(task)}
              </p>
            )}
          </div>

          <span className={`font-heading text-2xl ${done ? 'text-[#3F7A3E]' : 'text-[#8A6420]'}`}>+{task.xp_value}</span>
        </div>
      </DoodleCard>
      {floatKey > 0 && (
        <span key={floatKey} className="float-up pointer-events-none absolute right-4 top-1 font-heading text-2xl text-[#3F7A3E]" aria-hidden>
          +{task.xp_value} XP
        </span>
      )}
    </li>
  )
}
