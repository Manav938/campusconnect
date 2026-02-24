import { Link, useNavigate } from 'react-router-dom'
import { Bell, Calendar, Users, User, LayoutDashboard, Shield } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAuthStore } from '@/stores/authStore'
import { useNotifStore } from '@/stores/notifStore'
import { useState } from 'react'
import { NotificationPanel } from './NotificationPanel'
import { signOut } from '@/lib/firebase/auth'
import toast from 'react-hot-toast'

export function Navbar() {
  const { user, role } = useAuthStore()
  const { unreadCount } = useNotifStore()
  const [notifOpen, setNotifOpen] = useState(false)
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    toast.success('Signed out')
    navigate('/')
  }

  if (!user) return null

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5E7EB] bg-white h-16 flex items-center px-4">
      <div className="flex items-center justify-between w-full max-w-6xl mx-auto">
        <Link to="/home" className="font-semibold text-lg text-[#1A56DB]">
          CampusConnect
        </Link>
        <nav className="flex items-center gap-2">
          <Link to="/home">
            <Button variant="ghost" size="icon" aria-label="Home">
              <Calendar className="h-5 w-5" />
            </Button>
          </Link>
          <Link to="/my-events">
            <Button variant="ghost" size="icon" aria-label="My events">
              <Calendar className="h-5 w-5" />
            </Button>
          </Link>
          <Link to="/friends">
            <Button variant="ghost" size="icon" aria-label="Friends">
              <Users className="h-5 w-5" />
            </Button>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setNotifOpen(true)}
            aria-label="Notifications"
            className="relative"
          >
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 h-4 w-4 rounded-full bg-[#EF4444] text-[10px] font-medium text-white flex items-center justify-center">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </Button>
          {(role === 'coordinator' || role === 'admin') && (
            <Link to="/dashboard">
              <Button variant="ghost" size="icon" aria-label="Dashboard">
                <LayoutDashboard className="h-5 w-5" />
              </Button>
            </Link>
          )}
          {role === 'admin' && (
            <Link to="/admin">
              <Button variant="ghost" size="icon" aria-label="Admin">
                <Shield className="h-5 w-5" />
              </Button>
            </Link>
          )}
          <Link to="/profile">
            <Button variant="ghost" size="icon" aria-label="Profile">
              {user.photoURL ? (
                <img src={user.photoURL} alt="" className="h-8 w-8 rounded-full" />
              ) : (
                <User className="h-5 w-5" />
              )}
            </Button>
          </Link>
          <Button variant="secondary" size="sm" onClick={handleSignOut}>
            Sign out
          </Button>
        </nav>
      </div>
      <NotificationPanel open={notifOpen} onOpenChange={setNotifOpen} />
    </header>
  )
}
