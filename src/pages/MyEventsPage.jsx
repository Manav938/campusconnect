import { useQuery } from '@tanstack/react-query'
import { getUserRsvpedEvents } from '@/lib/firebase/rsvps'
import { useAuthStore } from '@/stores/authStore'
import { EventCard } from '@/components/EventCard'
import { useOptimisticRsvp } from '@/hooks/useOptimisticRsvp'
import { Skeleton } from '@/components/ui/skeleton'
import toast from 'react-hot-toast'

export function MyEventsPage() {
  const { user } = useAuthStore()
  const { data: events = [], isLoading } = useQuery({
    queryKey: ['my-events', user?.uid],
    queryFn: () => getUserRsvpedEvents(user.uid),
    enabled: !!user?.uid,
  })
  const { toggle, loadingId } = useOptimisticRsvp({
    onSuccess: () => toast.success('Updated'),
    onError: () => toast.error('Failed'),
  })

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto p-4">
        <h1 className="text-2xl font-bold text-[#111827] mb-4">My events</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-64 rounded-xl" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto p-4">
      <h1 className="text-2xl font-bold text-[#111827] mb-4">My events</h1>
      {events.length === 0 ? (
        <p className="text-[#6B7280]">You haven't RSVPed to any events yet.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {events.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              rsvpStatus="going"
              onRsvpToggle={() => toggle(event)}
              rsvpLoading={loadingId === (event.eventId || event.id)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
