import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'
import { onAuthStateChanged } from '@/lib/firebase/auth'
import { getUserProfile, createUserProfile } from '@/lib/firebase/users'
import { subscribeToUnreadCount } from '@/lib/firebase/notifications'
import { useAuthStore } from '@/stores/authStore'
import { useNotifStore } from '@/stores/notifStore'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { Navbar } from '@/components/Navbar'
import { LandingPage } from '@/pages/LandingPage'
import { OnboardingPage } from '@/pages/OnboardingPage'
import { HomePage } from '@/pages/HomePage'
import { EventDetailPage } from '@/pages/EventDetailPage'
import { MyEventsPage } from '@/pages/MyEventsPage'
import { FriendsPage } from '@/pages/FriendsPage'
import { ProfilePage } from '@/pages/ProfilePage'
import { UserProfilePage } from '@/pages/UserProfilePage'
import { DashboardPage } from '@/pages/DashboardPage'
import { CreateEventPage } from '@/pages/CreateEventPage'
import { UpdateEventPage } from '@/pages/UpdateEventPage'
import { AdminPage } from '@/pages/AdminPage'
import { NotFoundPage } from '@/pages/NotFoundPage'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 5 * 60 * 1000 },
  },
})

function AuthListener() {
  const setUser = useAuthStore((s) => s.setUser)
  const clearUser = useAuthStore((s) => s.clearUser)
  const setLoading = useAuthStore((s) => s.setLoading)
  const setUnreadCount = useNotifStore((s) => s.setUnreadCount)

  useEffect(() => {
    let unsubNotif = null
    let unsubAuth
    try {
      unsubAuth = onAuthStateChanged(async (user) => {
      if (unsubNotif) {
        unsubNotif()
        unsubNotif = null
      }
      if (!user) {
        clearUser()
        setLoading(false)
        return
      }
      try {
        let profile = await getUserProfile(user.uid)
        if (!profile) {
          await createUserProfile(user.uid, {
            displayName: user.displayName || '',
            email: user.email || '',
            photoURL: user.photoURL || null,
          })
          profile = { onboarded: false, role: 'student' }
        }
        setUser(user, profile.role || 'student', profile.onboarded !== false)
        unsubNotif = subscribeToUnreadCount(user.uid, (count) => setUnreadCount(count))
      } catch (err) {
        console.error('Auth setup error:', err)
        setUser(user, 'student', false)
        setLoading(false)
      }
    })
    } catch (err) {
      console.error('Auth listener error:', err)
      setLoading(false)
    }
    return () => {
      if (unsubAuth) unsubAuth()
      if (unsubNotif) unsubNotif()
    }
  }, [setUser, clearUser, setLoading, setUnreadCount])

  return null
}

function AppLayout({ children }) {
  return (
    <>
      <Navbar />
      <main>{children}</main>
    </>
  )
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Toaster position="bottom-right" />
      <BrowserRouter>
        <AuthListener />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route
            path="/onboarding"
            element={
              <ProtectedRoute>
                <OnboardingPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/home"
            element={
              <ProtectedRoute>
                <AppLayout><HomePage /></AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/events/:eventId"
            element={
              <ProtectedRoute>
                <AppLayout><EventDetailPage /></AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-events"
            element={
              <ProtectedRoute>
                <AppLayout><MyEventsPage /></AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/friends"
            element={
              <ProtectedRoute>
                <AppLayout><FriendsPage /></AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <AppLayout><ProfilePage /></AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile/:userId"
            element={
              <ProtectedRoute>
                <AppLayout><UserProfilePage /></AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute requireRole={['coordinator', 'admin']}>
                <AppLayout><DashboardPage /></AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/create"
            element={
              <ProtectedRoute requireRole={['coordinator', 'admin']}>
                <AppLayout><CreateEventPage /></AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/edit/:eventId"
            element={
              <ProtectedRoute requireRole={['coordinator', 'admin']}>
                <AppLayout><UpdateEventPage /></AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute requireRole="admin">
                <AppLayout><AdminPage /></AppLayout>
              </ProtectedRoute>
            }
          />
          <Route path="/404" element={<NotFoundPage />} />
          <Route path="*" element={<Navigate to="/404" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  )
}
