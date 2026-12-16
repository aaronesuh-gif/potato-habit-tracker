import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { useAuth } from './useAuth'
import { useToast } from '../components/Toast'
import type { Task, TaskInput } from '../lib/types'

function friendly(err: unknown) {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return "You're offline, try again"
  return (err as { message?: string })?.message ?? 'Something went wrong'
}

export function useTasks() {
  const { user } = useAuth()
  return useQuery({
    queryKey: ['tasks', user?.id],
    enabled: !!user,
    queryFn: async (): Promise<Task[]> => {
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: true })
      if (error) throw error
      return data as Task[]
    },
  })
}

export function useTaskMutations() {
  const { user } = useAuth()
  const qc = useQueryClient()
  const toast = useToast()
  const key = ['tasks', user?.id]
  const refresh = () => qc.invalidateQueries({ queryKey: key })
  const onError = (e: unknown) => toast(friendly(e))

  const create = useMutation({
    mutationFn: async (input: TaskInput) => {
      const tasks = qc.getQueryData<Task[]>(key) ?? []
      const sort_order = tasks.reduce((m, t) => Math.max(m, t.sort_order), -1) + 1
      const { error } = await supabase.from('tasks').insert({ ...input, user_id: user!.id, sort_order })
      if (error) throw error
    },
    onSuccess: refresh,
    onError,
  })

  const update = useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: Partial<Task> }) => {
      const { error } = await supabase.from('tasks').update(patch).eq('id', id)
      if (error) throw error
    },
    onSuccess: refresh,
    onError,
  })

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('tasks').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: refresh,
    onError,
  })

  // optimistic: new order shows immediately, rolls back with a toast on failure
  const reorder = useMutation({
    mutationFn: async (ordered: Task[]) => {
      const changed = ordered.map((t, i) => ({ t, i })).filter(({ t, i }) => t.sort_order !== i)
      const results = await Promise.all(
        changed.map(({ t, i }) => supabase.from('tasks').update({ sort_order: i }).eq('id', t.id)),
      )
      const failed = results.find((r) => r.error)
      if (failed?.error) throw failed.error
    },
    onMutate: async (ordered) => {
      await qc.cancelQueries({ queryKey: key })
      const prev = qc.getQueryData<Task[]>(key)
      qc.setQueryData<Task[]>(key, (old = []) => {
        const orderedIds = new Set(ordered.map((t) => t.id))
        const next = ordered.map((t, i) => ({ ...t, sort_order: i }))
        return [...next, ...old.filter((t) => !orderedIds.has(t.id))]
      })
      return { prev }
    },
    onError: (e, _v, ctx) => {
      if (ctx?.prev) qc.setQueryData(key, ctx.prev)
      onError(e)
    },
    onSettled: refresh,
  })

  return { create, update, remove, reorder }
}
