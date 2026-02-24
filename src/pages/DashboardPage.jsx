import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getEventsByOrganizer } from '@/lib/firebase/events'
import { useAuthStore } from '@/stores/authStore'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { format } from 'date-fns'
import { Plus, Pencil, Trash2, Users } from 'lucide-react'
import { RsvpListModal } from '@/components/RsvpListModal'
import { useState } from 'react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { deleteEvent } from '@/lib/firebase/events'
import { useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'

export function DashboardPage() {
  const { user } = useAuthStore()
  const queryClient = useQueryClient()
  const [rsvpEventId, setRsvpEventId] = useState(null)
  const [deleteId, setDeleteId] = useState(null)
  const { data: events = [], isLoading } = useQuery({
    queryKey: ['events', 'organizer', user?.uid],
    queryFn: () => getEventsByOrganizer(user.uid),
    enabled: !!user?.uid,
  })

  const handleDelete = async () => {
    if (!deleteId) return
    try {
      await deleteEvent(deleteId)
      queryClient.invalidateQueries({ queryKey: ['events'] })
      toast.success('Event deleted')
      setDeleteId(null)
    } catch (err) {
      toast.error(err.message || 'Delete failed')
    }
  }

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto p-4">
        <h1 className="text-2xl font-bold text-[#111827] mb-4">My events</h1>
        <div className="animate-pulse h-32 bg-[#E5E7EB] rounded-xl" />
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold text-[#111827]">Coordinator dashboard</h1>
        <Link to="/dashboard/create">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Create event
          </Button>
        </Link>
      </div>
      {events.length === 0 ? (
        <p className="text-[#6B7280]">You haven't created any events yet.</p>
      ) : (
        <div className="space-y-2">
          {events.map((event) => (
            <Card key={event.id}>
              <CardContent className="p-4 flex items-center justify-between flex-wrap gap-2">
                <div>
                  <p className="font-medium text-[#111827]">{event.title}</p>
                  <p className="text-sm text-[#6B7280]">
                    {event.eventDate?.toDate ? format(event.eventDate.toDate(), 'MMM d, yyyy') : '—'} · {event.category}
                  </p>
                  <p className="text-sm text-[#6B7280]">{event.rsvpCount ?? 0} RSVPs</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={event.status === 'deleted' ? 'destructive' : 'default'}>{event.status}</Badge>
                  <Button variant="secondary" size="sm" onClick={() => setRsvpEventId(event.eventId || event.id)}>
                    <Users className="h-4 w-4" />
                  </Button>
                  {event.status !== 'deleted' && (
                    <>
                      <Link to={`/dashboard/edit/${event.eventId || event.id}`}>
                        <Button variant="secondary" size="sm"><Pencil className="h-4 w-4" /></Button>
                      </Link>
                      <Button variant="destructive" size="sm" onClick={() => setDeleteId(event.eventId || event.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
      <RsvpListModal eventId={rsvpEventId} onClose={() => setRsvpEventId(null)} />
      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete event?</AlertDialogTitle>
            <AlertDialogDescription>
              This will hide the event from students. You can't undo this.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-white hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
