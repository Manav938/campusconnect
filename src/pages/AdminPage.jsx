import { useQuery } from '@tanstack/react-query'
import { collection, getDocs, query, where } from 'firebase/firestore'
import { db } from '@/lib/firebase/config'
import { updateUserRole } from '@/lib/firebase/users'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { format, startOfMonth, endOfMonth } from 'date-fns'

const CATEGORIES = ['Technical', 'Cultural', 'Sports', 'Placement', 'Workshop', 'Other']
const COLORS = ['#1A56DB', '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#6B7280']

export function AdminPage() {
  const queryClient = useQueryClient()
  const { data: events = [] } = useQuery({
    queryKey: ['admin', 'events'],
    queryFn: async () => {
      const snap = await getDocs(collection(db, 'events'))
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
    },
  })
  const { data: users = [] } = useQuery({
    queryKey: ['admin', 'users'],
    queryFn: async () => {
      const snap = await getDocs(collection(db, 'users'))
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
    },
  })
  const { data: rsvps = [] } = useQuery({
    queryKey: ['admin', 'rsvps'],
    queryFn: async () => {
      const snap = await getDocs(query(collection(db, 'rsvps'), where('status', '==', 'going')))
      return snap.docs.map((d) => d.data())
    },
  })

  const totalEvents = events.filter((e) => e.status !== 'deleted').length
  const totalStudents = users.filter((u) => u.role === 'student').length
  const thisMonth = new Date()
  const rsvpsThisMonth = rsvps.filter((r) => {
    const t = r.timestamp?.toDate?.()
    return t && t >= startOfMonth(thisMonth) && t <= endOfMonth(thisMonth)
  }).length
  const mostPopular = events
    .filter((e) => e.status === 'upcoming' || e.status === 'past')
    .sort((a, b) => (b.rsvpCount ?? 0) - (a.rsvpCount ?? 0))[0]

  const eventsByMonth = {}
  events.forEach((e) => {
    if (e.status === 'deleted') return
    const d = e.eventDate?.toDate?.() || e.createdAt?.toDate?.()
    if (!d) return
    const key = format(d, 'MMM yyyy')
    eventsByMonth[key] = (eventsByMonth[key] || 0) + 1
  })
  const barData = Object.entries(eventsByMonth).map(([name, count]) => ({ name, count })).slice(-12)

  const categoryCount = {}
  events.forEach((e) => {
    if (e.status === 'deleted') return
    categoryCount[e.category] = (categoryCount[e.category] || 0) + 1
  })
  const pieData = Object.entries(categoryCount).map(([name, value]) => ({ name, value }))

  const handleRole = async (uid, role) => {
    try {
      await updateUserRole(uid, role)
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] })
      toast.success('Role updated')
    } catch (err) {
      toast.error(err.message || 'Failed')
    }
  }

  return (
    <div className="max-w-6xl mx-auto p-4">
      <h1 className="text-2xl font-bold text-[#111827] mb-4">Admin dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-[#6B7280]">Total events</p>
            <p className="text-2xl font-bold text-[#111827]">{totalEvents}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-[#6B7280]">Total students</p>
            <p className="text-2xl font-bold text-[#111827]">{totalStudents}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-[#6B7280]">RSVPs this month</p>
            <p className="text-2xl font-bold text-[#111827]">{rsvpsThisMonth}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-[#6B7280]">Most popular event</p>
            <p className="text-lg font-medium text-[#111827] truncate">{mostPopular?.title || '—'}</p>
          </CardContent>
        </Card>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <Card>
          <CardContent className="p-4">
            <h2 className="font-semibold text-[#111827] mb-4">Events per month</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData}>
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#1A56DB" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <h2 className="font-semibold text-[#111827] mb-4">Events by category</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label
                  >
                    {pieData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardContent className="p-4">
          <h2 className="font-semibold text-[#111827] mb-4">User management</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#E5E7EB]">
                  <th className="text-left py-2">Name</th>
                  <th className="text-left py-2">Email</th>
                  <th className="text-left py-2">Role</th>
                  <th className="text-left py-2">Department</th>
                  <th className="text-left py-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.slice(0, 50).map((u) => (
                  <tr key={u.id} className="border-b border-[#E5E7EB]">
                    <td className="py-2">{u.displayName}</td>
                    <td className="py-2">{u.email}</td>
                    <td className="py-2">{u.role}</td>
                    <td className="py-2">{u.department}</td>
                    <td className="py-2">
                      {u.role !== 'coordinator' && (
                        <Button size="sm" variant="secondary" onClick={() => handleRole(u.id, 'coordinator')}>
                          Coordinator
                        </Button>
                      )}
                      {u.role !== 'admin' && (
                        <Button size="sm" variant="secondary" className="ml-1" onClick={() => handleRole(u.id, 'admin')}>
                          Admin
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
