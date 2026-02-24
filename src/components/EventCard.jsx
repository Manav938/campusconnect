import { Link } from 'react-router-dom'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { format } from 'date-fns'
import { Calendar } from 'lucide-react'
import { cn } from '@/lib/utils'

export function EventCard({ event, rsvpStatus, onRsvpToggle, rsvpLoading }) {
  const date = event.eventDate?.toDate?.() || new Date(event.eventDate)

  return (
    <Card className="overflow-hidden">
      {event.bannerUrl && (
        <div className="aspect-video w-full overflow-hidden bg-[#E5E7EB]">
          <img
            src={event.bannerUrl}
            alt=""
            className="w-full h-full object-cover"
            loading="lazy"
          />
        </div>
      )}
      <CardContent className="p-4">
        <div className="flex items-center gap-2 mb-2">
          <Badge>{event.category}</Badge>
          {event.status === 'past' && <Badge variant="secondary">Ended</Badge>}
        </div>
        <Link to={`/events/${event.eventId || event.id}`}>
          <h3 className="font-medium text-[#111827] hover:text-[#1A56DB] line-clamp-1">
            {event.title}
          </h3>
        </Link>
        <p className="text-sm text-[#6B7280] mt-1 flex items-center gap-1">
          <Calendar className="h-4 w-4 shrink-0" />
          {format(date, 'MMM d, yyyy')} · {event.eventTime || '—'}
        </p>
        <p className="text-sm text-[#6B7280] mt-1">{event.venue}</p>
        <p className="text-sm text-[#6B7280] mt-1">
          {event.rsvpCount ?? 0} going · by {event.organizerName || '—'}
        </p>
      </CardContent>
      <CardFooter className="p-4 pt-0">
        {event.status === 'past' ? (
          <span className="text-sm text-[#6B7280]">Event ended</span>
        ) : (
          <Button
            variant={rsvpStatus === 'going' ? 'secondary' : 'default'}
            size="sm"
            onClick={(e) => {
              e.preventDefault()
              onRsvpToggle?.(event)
            }}
            disabled={rsvpLoading}
          >
            {rsvpStatus === 'going' ? 'Cancel RSVP' : 'RSVP Yes'}
          </Button>
        )}
      </CardFooter>
    </Card>
  )
}
