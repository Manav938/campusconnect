import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetBody,
} from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { useAuthStore } from '@/stores/authStore'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { getNotifications, markAsRead, markAllAsRead } from '@/lib/firebase/notifications'
import { useNotifStore } from '@/stores/notifStore'
import { formatDistanceToNow } from 'date-fns'
import { useNavigate } from 'react-router-dom'

export function NotificationPanel({ open, onOpenChange }) {
  const { user } = useAuthStore()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const setUnreadCount = useNotifStore((s) => s.setUnreadCount)

  const { data: notifications = [], isLoading } = useQuery({
    queryKey: ['notifications', user?.uid],
    queryFn: () => getNotifications(user.uid),
    enabled: !!user?.uid && open,
  })

  const handleMarkAll = async () => {
    if (!user?.uid) return
    await markAllAsRead(user.uid)
    setUnreadCount(0)
    queryClient.invalidateQueries({ queryKey: ['notifications', user.uid] })
  }

  const handleClick = async (notif) => {
    await markAsRead(notif.id)
    queryClient.invalidateQueries({ queryKey: ['notifications', user.uid] })
    onOpenChange(false)
    if (notif.eventId) navigate(`/events/${notif.eventId}`)
  }

  const unread = notifications.filter((n) => !n.read)

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Notifications</SheetTitle>
          {unread.length > 0 && (
            <Button variant="secondary" size="sm" onClick={handleMarkAll}>
              Mark all read
            </Button>
          )}
        </SheetHeader>
        <SheetBody>
          {isLoading ? (
            <p className="text-sm text-[#6B7280]">Loading...</p>
          ) : notifications.length === 0 ? (
            <p className="text-sm text-[#6B7280]">No notifications yet.</p>
          ) : (
            <ul className="space-y-2">
              {notifications.map((notif) => (
                <li
                  key={notif.id}
                  onClick={() => handleClick(notif)}
                  className={`p-3 rounded-lg border cursor-pointer transition-colors hover:bg-[#F9FAFB] ${
                    notif.read ? 'bg-white' : 'bg-[#EBF2FF]'
                  }`}
                >
                  <p className="text-sm text-[#111827]">{notif.message}</p>
                  <p className="text-xs text-[#6B7280] mt-1">
                    {notif.timestamp?.toDate
                      ? formatDistanceToNow(notif.timestamp.toDate(), { addSuffix: true })
                      : ''}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </SheetBody>
      </SheetContent>
    </Sheet>
  )
}
