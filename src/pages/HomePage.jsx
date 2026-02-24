import { useState, useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getUpcomingEvents, getPastEvents } from '@/lib/firebase/events'
import { getGoingEventIds } from '@/lib/firebase/rsvps'
import { useAuthStore } from '@/stores/authStore'
import { EventCard } from '@/components/EventCard'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useOptimisticRsvp } from '@/hooks/useOptimisticRsvp'
import toast from 'react-hot-toast'

const CATEGORIES = ['Technical', 'Cultural', 'Sports', 'Placement', 'Workshop', 'Other']

export function HomePage() {
  const { user } = useAuthStore()
  const [tab, setTab] = useState('upcoming')
  const [category, setCategory] = useState('all')
  const [search, setSearch] = useState('')

  const { data: upcomingData, isLoading: upcomingLoading } = useQuery({
    queryKey: ['events', 'upcoming', category === 'all' ? undefined : { category }],
    queryFn: () =>
      getUpcomingEvents({
        limitCount: 20,
        ...(category !== 'all' && { category }),
      }),
    staleTime: 5 * 60 * 1000,
  })

  const { data: pastEvents = [], isLoading: pastLoading } = useQuery({
    queryKey: ['events', 'past'],
    queryFn: () => getPastEvents(20),
    enabled: tab === 'past',
    staleTime: 5 * 60 * 1000,
  })

  const events = tab === 'upcoming' ? upcomingData?.events ?? [] : pastEvents
  const isLoading = tab === 'upcoming' ? upcomingLoading : pastLoading

  const filtered = useMemo(() => {
    if (!search.trim()) return events
    const s = search.toLowerCase()
    return events.filter(
      (e) =>
        e.title?.toLowerCase().includes(s) || e.description?.toLowerCase().includes(s)
    )
  }, [events, search])

  const { data: goingIds = [], isLoading: goingLoading } = useQuery({
    queryKey: ['rsvps', 'going', user?.uid],
    queryFn: () => getGoingEventIds(user.uid),
    enabled: !!user?.uid,
  })
  const goingSet = useMemo(() => new Set(goingIds), [goingIds])

  const { toggle, loadingId } = useOptimisticRsvp({
    onSuccess: () => toast.success("You're registered!"),
    onError: () => toast.error('Failed to update RSVP'),
  })

  return (
    <div className="max-w-6xl mx-auto p-4">
      <h1 className="text-2xl font-bold text-[#111827] mb-4">Discover events</h1>
      <div className="flex flex-wrap gap-2 mb-4">
        <Button
          variant={tab === 'upcoming' ? 'default' : 'secondary'}
          size="sm"
          onClick={() => setTab('upcoming')}
        >
          Upcoming
        </Button>
        <Button
          variant={tab === 'past' ? 'default' : 'secondary'}
          size="sm"
          onClick={() => setTab('past')}
        >
          Past events
        </Button>
      </div>
      <div className="flex flex-wrap gap-2 mb-4">
        <Input
          placeholder="Search events..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-xs"
        />
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {CATEGORIES.map((c) => (
              <SelectItem key={c} value={c}>{c}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-64 rounded-xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-[#6B7280]">
          <p className="text-lg">No events yet.</p>
          <p>Check back soon!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              rsvpStatus={user ? (goingSet.has(event.eventId || event.id) ? 'going' : null) : null}
              onRsvpToggle={user ? () => toggle(event) : undefined}
              rsvpLoading={loadingId === (event.eventId || event.id)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
