import { Link, useNavigate } from 'react-router-dom'
import {
  DndContext, PointerSensor, TouchSensor, KeyboardSensor, closestCenter, useSensor, useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import DoodleCard from '../components/DoodleCard'
import PotatoAvatar from '../components/PotatoAvatar'
import { useCompletions } from '../hooks/useCompletions'
import { useTaskMutations, useTasks } from '../hooks/useTasks'
import { finishedOn } from '../lib/logic/due'
import { categoryLabel, repeatLabel, type Task } from '../lib/types'

function BackButton() {
  const navigate = useNavigate()
  return (
    <button onClick={() => navigate('/me')} aria-label="Back"
      className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-ink bg-white text-2xl shadow-hard">
      ‹
    </button>
  )
}

function TaskCard({ task, sortable }: { task: Task; sortable: boolean }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
    disabled: !sortable,
  })
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition, zIndex: isDragging ? 10 : undefined }}
      className={isDragging ? 'opacity-80' : ''}
    >
      <DoodleCard fill={task.archived ? '#F1EBDD' : '#FFFDF8'}>
        <div className="flex items-center gap-3">
          {sortable && (
            <button {...attributes} {...listeners} aria-label={`Drag to reorder ${task.title}`}
              className="touch-none px-1 text-2xl leading-none opacity-60 cursor-grab">
              ⠿
            </button>
          )}
          <Link to={`/tasks/${task.id}`} className="flex min-w-0 flex-1 items-center gap-3">
            <span className="text-2xl">{task.emoji || '🥔'}</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-bold">{task.title}</span>
              <span className="block truncate text-sm opacity-70">
                {categoryLabel(task.category)} · {repeatLabel(task)}
              </span>
            </span>
            <span className="font-heading text-xl text-[#8A6420]">+{task.xp_value}</span>
          </Link>
        </div>
      </DoodleCard>
    </li>
  )
}

export default function Tasks() {
  const { data: tasks = [], isLoading, error } = useTasks()
  const { reorder } = useTaskMutations()
  const { data: completions = [] } = useCompletions()
  const open = tasks.filter((t) => !finishedOn(t, completions))
  const active = open.filter((t) => !t.archived)
  const archived = open.filter((t) => t.archived)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  function onDragEnd(e: DragEndEvent) {
    const { active: a, over } = e
    if (!over || a.id === over.id) return
    const from = active.findIndex((t) => t.id === a.id)
    const to = active.findIndex((t) => t.id === over.id)
    reorder.mutate(arrayMove(active, from, to))
  }

  return (
    <main className="mx-auto max-w-[430px] space-y-4 p-4 pb-28">
      <header className="flex items-center gap-3">
        <BackButton />
        <h1 className="text-4xl">My tasks</h1>
      </header>

      {isLoading && <p className="font-heading text-2xl">Loading...</p>}
      {error && <p role="alert" className="font-heading text-xl text-[#B5483A]">Couldn't load tasks. Try refreshing.</p>}

      {!isLoading && !error && active.length === 0 && (
        <DoodleCard>
          <div className="flex items-center gap-3">
            <PotatoAvatar mood="happy" size={90} />
            <p className="font-heading text-2xl">No tasks yet, add your first one!</p>
          </div>
        </DoodleCard>
      )}

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={active.map((t) => t.id)} strategy={verticalListSortingStrategy}>
          <ul className="space-y-3">
            {active.map((t) => <TaskCard key={t.id} task={t} sortable />)}
          </ul>
        </SortableContext>
      </DndContext>

      <Link to="/tasks/new"
        className="block w-full rounded-xl border-2 border-ink bg-done py-3 text-center font-heading text-2xl shadow-hard">
        + New task
      </Link>

      {archived.length > 0 && (
        <section className="pt-2">
          <h2 className="mb-2 text-2xl">Archived</h2>
          <ul className="space-y-3">
            {archived.map((t) => <TaskCard key={t.id} task={t} sortable={false} />)}
          </ul>
        </section>
      )}
    </main>
  )
}
