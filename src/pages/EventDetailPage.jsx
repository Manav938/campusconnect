import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getEventById } from '@/lib/firebase/events'
import { getUserRsvpStatus } from '@/lib/firebase/rsvps'
import { useAuthStore } from '@/stores/authStore'
import { useOptimisticRsvp } from '@/hooks/useOptimisticRsvp'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { format } from 'date-fns'
import { Calendar, MapPin, Share2, User } from 'lucide-react'
import toast from 'react-hot-toast'
import { useEffect, useState } from 'react'
import { subscribeToEventCount } from '@/lib/firebase/events'

export function EventDetailPage() {
  const { eventId } = useParams()
  const { user } = useAuthStore()
  const { data: event, isLoading } = useQuery({
    queryKey: ['event', eventId],
    queryFn: () => getEventById(eventId),
    enabled: !!eventId,
  })
  const { data: rsvpStatus } = useQuery({
    queryKey: ['rsvpStatus', user?.uid, eventId],
    queryFn: () => getUserRsvpStatus(user.uid, eventId),
    enabled: !!user?.uid && !!eventId,
  })
  const [liveCount, setLiveCount] = useState(0)
  useEffect(() => {
    if (event?.rsvpCount != null) setLiveCount(event.rsvpCount)
  }, [event?.rsvpCount])
  useEffect(() => {
    if (!eventId) return
    const unsub = subscribeToEventCount(eventId, setLiveCount)
    return unsub
  }, [eventId])
  const { toggle, loadingId } = useOptimisticRsvp({
    onSuccess: (status) => toast.success(status === 'going' ? "You're registered!" : 'RSVP cancelled'),
    onError: () => toast.error('Failed to update RSVP'),
  })

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href)
    toast.success('Link copied!')
  }

  if (isLoading || !event) {
    return (
      <div className="max-w-2xl mx-auto p-4">
        <div className="animate-pulse h-8 bg-[#E5E7EB] rounded w-3/4 mb-4" />
        <div className="animate-pulse h-48 bg-[#E5E7EB] rounded" />
      </div>
    )
  }

  const date = event.eventDate?.toDate?.() || new Date(event.eventDate)
  const isGoing = rsvpStatus === 'going'
  const count = liveCount ?? event.rsvpCount ?? 0

  return (
    <div className="max-w-2xl mx-auto p-4">
      {event.bannerUrl && (
        <div className="aspect-video w-full rounded-xl overflow-hidden bg-[#E5E7EB] mb-4">
          <img src={event.bannerUrl} alt="" className="w-full h-full object-cover" />
        </div>
      )}
      <div className="flex items-center gap-2 mb-2">
        <Badge>{event.category}</Badge>
        {event.status === 'past' && <Badge variant="secondary">Ended</Badge>}
      </div>
      <h1 className="text-2xl font-bold text-[#111827] mb-2">{event.title}</h1>
      <p className="text-sm text-[#6B7280] flex items-center gap-1 mb-2">
        <Calendar className="h-4 w-4" />
        {format(date, 'EEEE, MMMM d, yyyy')} at {event.eventTime || '—'}
      </p>
      <p className="text-sm text-[#6B7280] flex items-center gap-1 mb-4">
        <MapPin className="h-4 w-4" />
        {event.venue}
        {event.mapsUrl && (
          <a href={event.mapsUrl} target="_blank" rel="noopener noreferrer" className="text-[#1A56DB] ml-1">
            (Map)
          </a>
        )}
      </p>
      <p className="text-[#111827] whitespace-pre-wrap mb-4">{event.description}</p>
      <div className="flex items-center gap-2 mb-4">
        <User className="h-4 w-4 text-[#6B7280]" />
        <span className="text-sm">By {event.organizerName}</span>
      </div>
      <div className="flex flex-wrap gap-2">
        {event.status !== 'past' && (
          <Button
            variant={isGoing ? 'secondary' : 'default'}
            onClick={() => toggle(event)}
            disabled={loadingId === eventId}
          >
            {isGoing ? 'Cancel RSVP' : 'RSVP Yes'}
          </Button>
        )}
        <Button variant="secondary" size="icon" onClick={handleShare}>
          <Share2 className="h-4 w-4" />
        </Button>
      </div>
      <p className="text-sm text-[#6B7280] mt-2">{count} going</p>
    </div>
  )
}
