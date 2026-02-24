import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getUserProfile } from '@/lib/firebase/users'
import { isFollowing, followUser, unfollowUser } from '@/lib/firebase/follows'
import { useAuthStore } from '@/stores/authStore'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { User } from 'lucide-react'
import toast from 'react-hot-toast'
import { useQueryClient } from '@tanstack/react-query'

export function UserProfilePage() {
  const { userId } = useParams()
  const { user } = useAuthStore()
  const queryClient = useQueryClient()
  const { data: profile, isLoading } = useQuery({
    queryKey: ['user', userId],
    queryFn: () => getUserProfile(userId),
    enabled: !!userId,
  })
  const { data: following = false } = useQuery({
    queryKey: ['isFollowing', user?.uid, userId],
    queryFn: () => isFollowing(user.uid, userId),
    enabled: !!user?.uid && !!userId && user.uid !== userId,
  })

  const handleFollow = async () => {
    if (!user?.uid || user.uid === userId) return
    try {
      if (following) {
        await unfollowUser(user.uid, userId)
        toast.success('Unfollowed')
      } else {
        await followUser(user.uid, userId)
        toast.success('Following')
      }
      queryClient.invalidateQueries({ queryKey: ['isFollowing', user.uid, userId] })
      queryClient.invalidateQueries({ queryKey: ['user', userId] })
    } catch (err) {
      toast.error(err.message || 'Failed')
    }
  }

  if (isLoading || !profile) {
    return (
      <div className="max-w-md mx-auto p-4">
        <div className="animate-pulse h-32 bg-[#E5E7EB] rounded-xl" />
      </div>
    )
  }

  const isOwn = user?.uid === userId

  return (
    <div className="max-w-md mx-auto p-4">
      <Card>
        <CardContent className="p-6 flex flex-col items-center">
          {profile.photoURL ? (
            <img src={profile.photoURL} alt="" className="h-24 w-24 rounded-full mb-4" />
          ) : (
            <div className="h-24 w-24 rounded-full bg-[#E5E7EB] flex items-center justify-center mb-4">
              <User className="h-12 w-12 text-[#6B7280]" />
            </div>
          )}
          <p className="font-semibold text-[#111827]">{profile.displayName}</p>
          <p className="text-sm text-[#6B7280]">{profile.course} · Year {profile.year}</p>
          {!isOwn && (
            <Button
              variant={following ? 'secondary' : 'default'}
              className="mt-4"
              onClick={handleFollow}
            >
              {following ? 'Unfollow' : 'Follow'}
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
