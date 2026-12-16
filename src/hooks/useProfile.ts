import { useEffect } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { useAuth } from './useAuth'
import { useToast } from '../components/Toast'
import type { Profile } from '../lib/types'

export const browserTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/New_York'

const defaults = (): Profile => ({
  timezone: browserTimeZone(), week_starts_on: 1, streak_rule: 'any', display_name: null,
})

export function useProfile() {
  const { user } = useAuth()
  const qc = useQueryClient()
  const key = ['profile', user?.id]

  const query = useQuery({
    queryKey: key,
    enabled: !!user,
    queryFn: async (): Promise<Profile> => {
      const { data, error } = await supabase.from('profiles').select('*').eq('id', user!.id).maybeSingle()
      if (error) throw error
      if (data) return data as Profile
      // the signup trigger normally makes this row; create it if it is somehow missing
      const fresh = { id: user!.id, ...defaults() }
      const { error: insErr } = await supabase.from('profiles').insert(fresh)
      if (insErr) throw insErr
      return fresh
    },
  })

  // one-time: adopt this device's time zone (new profiles start on a default)
  useEffect(() => {
    const p = query.data
    if (!p || !user) return
    const flag = `tz-detected-${user.id}`
    if (localStorage.getItem(flag)) return
    localStorage.setItem(flag, '1')
    const tz = browserTimeZone()
    if (p.timezone !== tz) {
      supabase.from('profiles').update({ timezone: tz }).eq('id', user.id).then(({ error }) => {
        if (!error) qc.invalidateQueries({ queryKey: key })
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query.data, user])

  return query
}

export function useUpdateProfile() {
  const { user } = useAuth()
  const qc = useQueryClient()
  const toast = useToast()
  return useMutation({
    mutationFn: async (patch: Partial<Profile>) => {
      const { error } = await supabase.from('profiles').update(patch).eq('id', user!.id)
      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['profile', user?.id] }),
    onError: (e: unknown) => toast((e as Error).message ?? 'Could not save'),
  })
}
