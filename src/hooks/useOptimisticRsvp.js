import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { toggleRsvp } from '@/lib/firebase/rsvps'
import { useAuthStore } from '@/stores/authStore'

export function useOptimisticRsvp({ onSuccess, onError } = {}) {
  const { user } = useAuthStore()
  const queryClient = useQueryClient()
  const [loadingId, setLoadingId] = useState(null)

  const toggle = async (event) => {
    if (!user?.uid) return
    const eventId = event.eventId || event.id
    setLoadingId(eventId)
    try {
      const newStatus = await toggleRsvp(user.uid, eventId)
      queryClient.invalidateQueries({ queryKey: ['events'] })
      queryClient.invalidateQueries({ queryKey: ['rsvps', 'going', user.uid] })
      queryClient.invalidateQueries({ queryKey: ['event', eventId] })
      onSuccess?.(newStatus)
    } catch (err) {
      onError?.(err)
    } finally {
      setLoadingId(null)
    }
  }

  return { toggle, loadingId }
}
