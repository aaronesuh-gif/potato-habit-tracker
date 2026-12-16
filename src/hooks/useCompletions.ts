import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { useAuth } from './useAuth'
import { useToast } from '../components/Toast'
import type { Completion, Task } from '../lib/types'

const PAGE = 1000

// All history is loaded because streaks and XP are derived from every completion.
export function useCompletions() {
  const { user } = useAuth()
  return useQuery({
    queryKey: ['completions', user?.id],
    enabled: !!user,
    queryFn: async (): Promise<Completion[]> => {
      const all: Completion[] = []
      for (let from = 0; ; from += PAGE) {
        const { data, error } = await supabase
          .from('completions')
          .select('id, task_id, local_date, xp_earned')
          .order('local_date', { ascending: true })
          .range(from, from + PAGE - 1)
        if (error) throw error
        all.push(...(data as Completion[]))
        if (data.length < PAGE) break
      }
      return all
    },
  })
}

type Vars = { task: Task; date: string; done: boolean }

export function useToggleCompletion() {
  const { user } = useAuth()
  const qc = useQueryClient()
  const toast = useToast()
  const key = ['completions', user?.id]

  const mutation = useMutation({
    // run one at a time, in order, so a quick double-tap can't race itself
    scope: { id: 'completions' },
    mutationFn: async ({ task, date, done }: Vars) => {
      if (done) {
        const { error } = await supabase.from('completions').insert({
          user_id: user!.id, task_id: task.id, local_date: date, xp_earned: task.xp_value,
        })
        // 23505 = already saved (unique task + day), which is fine
        if (error && error.code !== '23505') throw error
      } else {
        const { error } = await supabase.from('completions').delete().eq('task_id', task.id).eq('local_date', date)
        if (error) throw error
      }
    },
    onMutate: async ({ task, date, done }) => {
      await qc.cancelQueries({ queryKey: key })
      const prev = qc.getQueryData<Completion[]>(key)
      qc.setQueryData<Completion[]>(key, (old = []) =>
        done
          ? [...old, { id: `tmp-${task.id}-${date}`, task_id: task.id, local_date: date, xp_earned: task.xp_value }]
          : old.filter((c) => !(c.task_id === task.id && c.local_date === date)),
      )
      return { prev }
    },
    onError: (e, _v, ctx) => {
      if (ctx?.prev) qc.setQueryData(key, ctx.prev)
      qc.invalidateQueries({ queryKey: key }) // resync with the server after a failure
      toast(!navigator.onLine ? "You're offline, try again" : ((e as Error).message ?? 'Could not save'))
    },
  })

  /** Flip a task's check for a date. Returns the new checked state. */
  function toggle(task: Task, date: string): boolean {
    const current = qc.getQueryData<Completion[]>(key) ?? []
    const isDone = current.some((c) => c.task_id === task.id && c.local_date === date)
    mutation.mutate({ task, date, done: !isDone })
    return !isDone
  }

  return { toggle }
}
