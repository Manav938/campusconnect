import * as React from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { useQuery } from '@tanstack/react-query'
import { getEventRsvpList } from '@/lib/firebase/rsvps'
import { getUserProfile } from '@/lib/firebase/users'
import { format } from 'date-fns'
import { cn } from '@/lib/utils'

export function RsvpListModal({ eventId, onClose }) {
  const { data: rsvpList = [], isLoading } = useQuery({
    queryKey: ['rsvp-list', eventId],
    queryFn: () => getEventRsvpList(eventId),
    enabled: !!eventId,
  })
  const [users, setUsers] = React.useState([])
  React.useEffect(() => {
    if (!rsvpList.length) return
    Promise.all(rsvpList.map((r) => getUserProfile(r.userId))).then(setUsers)
  }, [rsvpList])

  const open = !!eventId
  return (
    <Dialog.Root open={open} onOpenChange={(o) => !o && onClose?.()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50" />
        <Dialog.Content
          className={cn(
            'fixed left-[50%] top-[50%] z-50 w-full max-w-md translate-x-[-50%] translate-y-[-50%] rounded-xl border bg-white p-6 shadow-lg'
          )}
        >
          <Dialog.Title className="text-lg font-semibold">Attendees</Dialog.Title>
          {isLoading ? (
            <p className="text-sm text-[#6B7280] mt-2">Loading...</p>
          ) : rsvpList.length === 0 ? (
            <p className="text-sm text-[#6B7280] mt-2">No one has RSVPed yet.</p>
          ) : (
            <ul className="mt-2 max-h-64 overflow-y-auto space-y-2">
              {rsvpList.map((r, i) => {
                const u = users[i]
                return (
                  <li key={r.userId} className="flex items-center gap-2 text-sm">
                    {u?.photoURL ? (
                      <img src={u.photoURL} alt="" className="h-8 w-8 rounded-full" />
                    ) : (
                      <div className="h-8 w-8 rounded-full bg-[#E5E7EB]" />
                    )}
                    <span className="font-medium">{u?.displayName || r.userId}</span>
                    <span className="text-[#6B7280]">
                      {r.timestamp?.toDate ? format(r.timestamp.toDate(), 'MMM d, h:mm a') : ''}
                    </span>
                  </li>
                )
              })}
            </ul>
          )}
          <Dialog.Close asChild>
            <button className="mt-4 text-sm text-[#1A56DB] hover:underline">Close</button>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
