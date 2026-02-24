import { useAuthStore } from '@/stores/authStore'
import { useQuery } from '@tanstack/react-query'
import { getUserProfile } from '@/lib/firebase/users'
import { Card, CardContent } from '@/components/ui/card'
import { User } from 'lucide-react'

export function ProfilePage() {
  const { user } = useAuthStore()
  const { data: profile } = useQuery({
    queryKey: ['user', user?.uid],
    queryFn: () => getUserProfile(user.uid),
    enabled: !!user?.uid,
  })

  const p = profile || {}
  return (
    <div className="max-w-md mx-auto p-4">
      <h1 className="text-2xl font-bold text-[#111827] mb-4">My profile</h1>
      <Card>
        <CardContent className="p-6 flex flex-col items-center">
          {user?.photoURL ? (
            <img src={user.photoURL} alt="" className="h-24 w-24 rounded-full mb-4" />
          ) : (
            <div className="h-24 w-24 rounded-full bg-[#E5E7EB] flex items-center justify-center mb-4">
              <User className="h-12 w-12 text-[#6B7280]" />
            </div>
          )}
          <p className="font-semibold text-[#111827]">{p.displayName || user?.displayName}</p>
          <p className="text-sm text-[#6B7280]">{p.email || user?.email}</p>
          <p className="text-sm text-[#6B7280] mt-2">Student ID: {p.studentId || '—'}</p>
          <p className="text-sm text-[#6B7280]">{p.course} · Year {p.year} · {p.department}</p>
          <p className="text-xs text-[#6B7280] mt-2">Role: {p.role}</p>
        </CardContent>
      </Card>
    </div>
  )
}
