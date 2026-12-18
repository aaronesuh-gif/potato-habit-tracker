import { useEffect, useState, type FormEvent } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import PotatoAvatar from '../components/PotatoAvatar'
import { useToast } from '../components/Toast'
import { useTaskMutations, useTasks } from '../hooks/useTasks'
import { PRESET_CATEGORIES, WEEKDAYS, type Frequency, type TaskInput } from '../lib/types'

const XP_CHOICES = [5, 10, 20, 30]
const inputCls =
  'w-full rounded-xl border-2 border-ink bg-[#FFFDF8] px-3 py-3 text-base outline-none focus:ring-2 focus:ring-tan'
const chip = (on: boolean) =>
  `rounded-full border-2 border-ink px-4 py-2 font-bold ${on ? 'bg-tan shadow-hard' : 'bg-[#FFFDF8]'}`

export default function TaskEdit() {
  const { id } = useParams()
  const isNew = !id
  const navigate = useNavigate()
  // return to wherever this screen was opened from
  const backTo = (useLocation().state as { from?: string } | null)?.from ?? '/tasks'
  const toast = useToast()
  const { data: tasks = [], isLoading } = useTasks()
  const { create, update, remove } = useTaskMutations()
  const existing = tasks.find((t) => t.id === id)

  const [title, setTitle] = useState('')
  const [emoji, setEmoji] = useState('')
  const [category, setCategory] = useState('other')
  const [customCat, setCustomCat] = useState('')
  const [addingCustom, setAddingCustom] = useState(false)
  const [frequency, setFrequency] = useState<Frequency>('daily')
  const [days, setDays] = useState<number[]>([1, 2, 3, 4, 5])
  const [weeklyTarget, setWeeklyTarget] = useState(3)
  const [xp, setXp] = useState(10)
  const [dueDate, setDueDate] = useState('')
  const [err, setErr] = useState('')
  const [loaded, setLoaded] = useState(isNew)

  // fill the form once the task being edited has loaded
  useEffect(() => {
    if (!existing || loaded) return
    setTitle(existing.title)
    setEmoji(existing.emoji ?? '')
    setCategory(existing.category)
    setFrequency(existing.frequency)
    setDays(existing.days_of_week ?? [1, 2, 3, 4, 5])
    setWeeklyTarget(existing.weekly_target ?? 1)
    setXp(existing.xp_value)
    setDueDate(existing.due_date ?? '')
    setLoaded(true)
  }, [existing, loaded])

  const isPreset = PRESET_CATEGORIES.some((c) => c.key === category)
  const busy = create.isPending || update.isPending || remove.isPending

  if (!isNew && !isLoading && !existing) {
    return (
      <main className="mx-auto max-w-[430px] p-6">
        <p className="font-heading text-2xl">Task not found.</p>
        <button className="mt-3 underline" onClick={() => navigate('/tasks')}>Back to tasks</button>
      </main>
    )
  }

  function buildInput(): TaskInput | null {
    if (!title.trim()) { setErr('Give your task a name'); return null }
    if (frequency === 'days_of_week' && days.length === 0) { setErr('Pick at least one day'); return null }
    if (frequency === 'once' && !dueDate) { setErr('Pick a due date'); return null }
    setErr('')
    return {
      title: title.trim(),
      emoji: emoji.trim() || null,
      category: category.trim() || 'other',
      frequency,
      days_of_week: frequency === 'days_of_week' ? [...days].sort() : null,
      weekly_target: frequency === 'weekly' ? weeklyTarget : null,
      xp_value: xp,
      // only sent for one-time tasks, so other saves work even without the column
      ...(frequency === 'once' ? { due_date: dueDate } : {}),
    }
  }

  async function onSave(e: FormEvent) {
    e.preventDefault()
    const input = buildInput()
    if (!input) return
    try {
      if (isNew) await create.mutateAsync(input)
      else await update.mutateAsync({ id: id!, patch: input })
      navigate(backTo)
    } catch { /* toast shown by the mutation */ }
  }

  async function onArchive() {
    if (!existing) return
    try {
      await update.mutateAsync({ id: existing.id, patch: { archived: !existing.archived } })
      toast(existing.archived ? 'Task restored' : 'Task archived')
      navigate('/tasks')
    } catch { /* toast shown */ }
  }

  async function onDelete() {
    if (!existing) return
    if (!window.confirm(`Delete "${existing.title}"? This also removes its history. Archive instead to keep it.`)) return
    try {
      await remove.mutateAsync(existing.id)
      navigate('/tasks')
    } catch { /* toast shown */ }
  }

  return (
    <main className="mx-auto max-w-[430px] p-4 pb-10">
      <header className="mb-4 flex items-center gap-3">
        <button onClick={() => navigate(backTo)} aria-label="Back"
          className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-ink bg-white text-2xl shadow-hard">‹</button>
        <h1 className="text-4xl">{isNew ? 'New task' : 'Edit task'}</h1>
      </header>

      {!loaded ? (
        <p className="font-heading text-2xl">Loading...</p>
      ) : (
        <form onSubmit={onSave} className="space-y-5" noValidate>
          <div>
            <label htmlFor="title" className="mb-1 block font-bold">What do you want to do?</label>
            <input id="title" className={inputCls} value={title} maxLength={80}
              placeholder="Read 20 pages" onChange={(e) => setTitle(e.target.value)} />
            {err && <p role="alert" className="mt-1 font-heading text-lg text-[#B5483A]">{err}</p>}
          </div>

          <div>
            <label htmlFor="emoji" className="mb-1 block font-bold">Emoji</label>
            <input id="emoji" className={`${inputCls} w-24 text-center text-2xl`} value={emoji} maxLength={4}
              placeholder="📚" onChange={(e) => setEmoji(e.target.value)} />
          </div>

          <div>
            <p className="mb-2 font-bold">Category</p>
            <div className="flex flex-wrap gap-2">
              {PRESET_CATEGORIES.map((c) => (
                <button type="button" key={c.key} className={chip(category === c.key)}
                  onClick={() => { setCategory(c.key); setAddingCustom(false) }}>{c.label}</button>
              ))}
              {!isPreset && !addingCustom && (
                <button type="button" className={chip(true)}>{category}</button>
              )}
              <button type="button" onClick={() => setAddingCustom(true)}
                className="rounded-full border-2 border-dashed border-ink px-4 py-2 font-bold opacity-70">+ New</button>
            </div>
            {addingCustom && (
              <div className="mt-2 flex gap-2">
                <input className={inputCls} value={customCat} maxLength={20} placeholder="Category name"
                  onChange={(e) => setCustomCat(e.target.value)} aria-label="Custom category" />
                <button type="button" className={chip(true)}
                  onClick={() => { if (customCat.trim()) { setCategory(customCat.trim()); setCustomCat(''); setAddingCustom(false) } }}>
                  Add
                </button>
              </div>
            )}
          </div>

          <div>
            <p className="mb-2 font-bold">Repeat</p>
            <div className="grid grid-cols-4 overflow-hidden rounded-xl border-2 border-ink">
              {([['daily', 'Every day'], ['days_of_week', 'Certain days'], ['weekly', 'X a week'], ['once', 'Due date']] as const).map(([v, label]) => (
                <button type="button" key={v} onClick={() => setFrequency(v)} aria-pressed={frequency === v}
                  className={`py-3 font-bold ${frequency === v ? 'bg-tan' : 'bg-[#FFFDF8]'} ${v !== 'daily' ? 'border-l-2 border-ink' : ''}`}>
                  {label}
                </button>
              ))}
            </div>

            {frequency === 'once' && (
              <div className="mt-3">
                <label htmlFor="due" className="mb-1 block font-bold">Due on</label>
                <input id="due" type="date" className={inputCls} value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)} />
                <p className="mt-1 text-sm opacity-70">One-time task: it goes away when you check it off.</p>
              </div>
            )}

            {frequency === 'days_of_week' && (
              <div className="mt-3 flex justify-between">
                {WEEKDAYS.map((d) => {
                  const on = days.includes(d.value)
                  return (
                    <button type="button" key={d.value} aria-label={d.name} aria-pressed={on}
                      onClick={() => setDays(on ? days.filter((x) => x !== d.value) : [...days, d.value])}
                      className={`h-11 w-11 rounded-full border-2 border-ink font-bold ${on ? 'bg-done' : 'bg-[#FFFDF8]'}`}>
                      {d.short}
                    </button>
                  )
                })}
              </div>
            )}

            {frequency === 'weekly' && (
              <div className="mt-3 flex items-center gap-3">
                <button type="button" aria-label="Fewer"
                  onClick={() => setWeeklyTarget(Math.max(1, weeklyTarget - 1))}
                  className="h-11 w-11 rounded-full border-2 border-ink bg-[#FFFDF8] text-2xl">−</button>
                <span className="font-heading text-2xl">{weeklyTarget} time{weeklyTarget > 1 ? 's' : ''} a week</span>
                <button type="button" aria-label="More"
                  onClick={() => setWeeklyTarget(Math.min(7, weeklyTarget + 1))}
                  className="h-11 w-11 rounded-full border-2 border-ink bg-[#FFFDF8] text-2xl">+</button>
              </div>
            )}
          </div>

          <div>
            <p className="mb-2 font-bold">XP for this task</p>
            <div className="grid grid-cols-4 gap-2">
              {XP_CHOICES.map((v) => (
                <button type="button" key={v} aria-pressed={xp === v}
                  className={`rounded-xl border-2 border-ink py-3 font-heading text-xl ${xp === v ? 'bg-tan shadow-hard' : 'bg-[#FFFDF8]'}`}
                  onClick={() => setXp(v)}>+{v}</button>
              ))}
            </div>
            <p className="mt-1 text-sm opacity-70">Tip: give harder tasks more XP.</p>
          </div>

          <div className="flex items-center gap-3 py-2">
            <PotatoAvatar mood="happy" size={80} />
            <span className="font-heading text-2xl">{isNew ? 'Ooh, a new one!' : 'Tweaking time!'}</span>
          </div>

          <button type="submit" disabled={busy}
            className="w-full rounded-xl border-2 border-ink bg-done py-3 font-heading text-3xl shadow-hard disabled:opacity-60">
            {busy ? '...' : 'Save task'}
          </button>

          {!isNew && existing && (
            <div className="grid grid-cols-2 gap-3">
              <button type="button" onClick={onArchive} disabled={busy}
                className="rounded-xl border-2 border-ink bg-[#FFFDF8] py-3 font-heading text-2xl shadow-hard">
                {existing.archived ? 'Unarchive' : 'Archive'}
              </button>
              <button type="button" onClick={onDelete} disabled={busy}
                className="rounded-xl border-2 border-ink bg-[#F3D6D0] py-3 font-heading text-2xl shadow-hard">
                Delete
              </button>
            </div>
          )}
        </form>
      )}
    </main>
  )
}
