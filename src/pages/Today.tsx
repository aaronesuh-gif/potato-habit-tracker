import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { format, parseISO } from 'date-fns'
import Confetti from '../components/Confetti'
import DoodleCard from '../components/DoodleCard'
import PotatoAvatar from '../components/PotatoAvatar'
import StreakBadge from '../components/StreakBadge'
import TaskRow from '../components/TaskRow'
import XpBar from '../components/XpBar'
import { useStats } from '../hooks/useStats'
import { useToggleCompletion } from '../hooks/useCompletions'
import { localHourIn } from '../lib/logic/dates'
import { dayInfo } from '../lib/logic/dayStatus'
import { dueTasks, finishedOn, isCompleted, weeklyProgress } from '../lib/logic/due'
import { DAY_BONUS } from '../lib/logic/xp'

export default function Today() {
  const { tasks, completions, profile, now, stats, isLoading, error } = useStats()
  const { toggle } = useToggleCompletion()
  const [bounceKey, setBounceKey] = useState(0)
  const [confettiKey, setConfettiKey] = useState(0)
  const [bonusShown, setBonusShown] = useState(false)
  const [leaving, setLeaving] = useState<string[]>([]) // finished one-time tasks, shown briefly

  const today = stats?.today
  const info = stats && profile ? dayInfo(stats.today, stats.today, tasks, completions, profile) : null
  const allDone = info?.status === 'all'

  // celebrate when the day flips to "all done" while you're watching (not on first load)
  const prevAll = useRef<boolean | null>(null)
  useEffect(() => {
    if (info === null) return
    if (prevAll.current === false && allDone) {
      setConfettiKey((k) => k + 1)
      setBonusShown(true)
    }
    if (!allDone) setBonusShown(false)
    prevAll.current = allDone
  }, [allDone, info])

  if (isLoading || !stats || !profile || !today) {
    return <p className="p-6 text-center font-heading text-2xl">{error ? "Couldn't load. Try refreshing." : 'Loading...'}</p>
  }

  const due = dueTasks(tasks, today, completions, profile)
  const doneCount = due.filter((t) => isCompleted(t.id, today, completions)).length
  // one-time tasks leave the list once checked off (their XP and history stay)
  const stillShown = (t: (typeof tasks)[number]) => !finishedOn(t, completions) || leaving.includes(t.id)
  const visible = due.filter(stillShown)
  const upcoming = tasks
    .filter((t) => t.frequency === 'once' && !t.archived && (t.due_date ?? '') > today && !due.includes(t) && stillShown(t))
    .sort((a, b) => a.due_date!.localeCompare(b.due_date!))
  const { mood, level, streaks } = stats
  const sad = mood.mood === 'sad'
  const hour = localHourIn(profile.timezone, now)
  const hoursLeft = Math.max(1, 24 - hour)

  const remaining = (info?.countedTotal ?? 0) - (info?.countedDone ?? 0)
  let title = "Let's gooo!"
  let line: string
  if (sad) {
    title = 'Uh oh...'
    line = streaks.current > 0
      ? `${hoursLeft} ${hoursLeft === 1 ? 'hour' : 'hours'} left to save your ${streaks.current}-day streak. Just one task does it.`
      : "Your streak reset. Today is a fresh start. Just one task turns it around."
  } else if (allDone) {
    line = `All done! You earned the +${DAY_BONUS} XP bonus.`
  } else if (due.length === 0) {
    line = 'Nothing due today. Enjoy your potato time.'
  } else if (mood.todayCounts) {
    line = remaining > 0
      ? `Streak is safe for today. ${remaining} more and you get the all-done bonus.`
      : 'Streak is safe for today.'
  } else {
    line = streaks.current > 0 ? 'Do one task to keep your streak going.' : 'Do one task to start a streak.'
  }

  function onToggle(taskId: string) {
    const task = tasks.find((t) => t.id === taskId)!
    const nowDone = toggle(task, today!)
    if (!nowDone) return
    setBounceKey((k) => k + 1)
    if (task.frequency === 'once') {
      // let the check mark and +XP animate before the row goes away
      setLeaving((ids) => [...ids, taskId])
      setTimeout(() => setLeaving((ids) => ids.filter((x) => x !== taskId)), 900)
    }
  }

  return (
    <main className="space-y-4 p-4">
      <Confetti key={`c${confettiKey}`} burstKey={confettiKey} />
      <header className="flex items-baseline justify-between gap-2">
        <h1 className="text-3xl">{format(parseISO(today), 'EEEE, MMM d')}</h1>
        <span className="shrink-0 text-sm font-bold opacity-70">
          {sad ? `${format(now, 'h:mm a')} · ` : ''}{doneCount} of {due.length} done
        </span>
      </header>

      <DoodleCard fill={sad ? '#E3EDF9' : '#FFFDF8'}>
        <div className="flex items-center gap-3">
          <PotatoAvatar mood={mood.image} size={140} bounceKey={bounceKey} />
          <div>
            <h2 className="text-3xl leading-tight">{title}</h2>
            <p className="opacity-80">{line}</p>
            {bonusShown && <p className="pop-in mt-1 font-heading text-2xl text-[#3F7A3E]">+{DAY_BONUS} bonus!</p>}
          </div>
        </div>
      </DoodleCard>

      <div className="grid grid-cols-2 gap-3">
        <StreakBadge streak={streaks.current} best={streaks.longest} atRisk={sad && streaks.current > 0} />
        <DoodleCard fill="#FBF0D5">
          <div className="space-y-1.5 !py-0">
            <div className="flex items-baseline justify-between">
              <span className="font-heading text-3xl leading-none">Lv {level.level}</span>
              <span className="text-xs opacity-70">{level.xpIntoLevel} / {level.xpForNext} XP</span>
            </div>
            <XpBar progress={level.progress} />
          </div>
        </DoodleCard>
      </div>

      <h2 className="pt-1 text-3xl">Today's tasks</h2>
      {visible.length === 0 ? (
        <DoodleCard>
          <p className="font-heading text-2xl">
            {due.length > 0 ? 'All done for today!'
              : tasks.some((t) => !t.archived) ? 'Nothing due today!' : 'No tasks yet, add your first one!'}
          </p>
        </DoodleCard>
      ) : (
        <ul className="space-y-3">
          {visible.map((t) => (
            <TaskRow key={t.id} task={t} done={isCompleted(t.id, today, completions)}
              onToggle={() => onToggle(t.id)}
              overdue={t.frequency === 'once' && !!t.due_date && t.due_date < today && !isCompleted(t.id, today, completions)}
              weekly={t.frequency === 'weekly' ? weeklyProgress(t, today, completions, profile) : undefined} />
          ))}
        </ul>
      )}

      {upcoming.length > 0 && (
        <>
          <h2 className="pt-1 text-3xl">Coming up</h2>
          <ul className="space-y-3">
            {upcoming.map((t) => (
              <TaskRow key={t.id} task={t} done={isCompleted(t.id, today, completions)}
                onToggle={() => onToggle(t.id)} />
            ))}
          </ul>
        </>
      )}

      <Link to="/tasks/new" state={{ from: '/' }} aria-label="Add task"
        className="fixed bottom-24 right-[max(1rem,calc(50%-215px+1rem))] z-30 flex h-16 w-16 items-center justify-center rounded-full border-2 border-ink bg-tan text-4xl shadow-hard">
        +
      </Link>
    </main>
  )
}
