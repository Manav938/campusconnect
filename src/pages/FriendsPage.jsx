import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getFollowing, followUser, unfollowUser, isFollowing } from '@/lib/firebase/follows'
import { getFriendsRsvps } from '@/lib/firebase/rsvps'
import { searchUsers } from '@/lib/firebase/users'
import { useAuthStore } from '@/stores/authStore'
import { Link } from 'react-router-dom'
import { formatDistanceToNow } from 'date-fns'
import { User, Search } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import toast from 'react-hot-toast'
import { useQueryClient } from '@tanstack/react-query'

export function FriendsPage() {
  const { user } = useAuthStore()
  const queryClient = useQueryClient()
  const [searchQuery, setSearchQuery] = useState('')
  const { data: following = [] } = useQuery({
    queryKey: ['following', user?.uid],
    queryFn: () => getFollowing(user.uid),
    enabled: !!user?.uid,
  })
  const { data: feed = [], isLoading } = useQuery({
    queryKey: ['friends-rsvps', following],
    queryFn: () => getFriendsRsvps(following),
    enabled: !!user?.uid && following.length > 0,
  })
  const debouncedSearch = searchQuery.trim().length >= 2 ? searchQuery.trim() : ''
  const { data: searchResults = [] } = useQuery({
    queryKey: ['searchUsers', debouncedSearch],
    queryFn: () => searchUsers(debouncedSearch),
    enabled: !!debouncedSearch,
  })
  const followingSet = new Set(following)

  const handleFollow = async (followeeId) => {
    if (!user?.uid || followeeId === user.uid) return
    try {
      if (followingSet.has(followeeId)) {
        await unfollowUser(user.uid, followeeId)
        toast.success('Unfollowed')
      } else {
        await followUser(user.uid, followeeId)
        toast.success('Following')
      }
      queryClient.invalidateQueries({ queryKey: ['following', user.uid] })
      queryClient.invalidateQueries({ queryKey: ['friends-rsvps', following] })
    } catch (err) {
      toast.error(err.message || 'Failed')
    }
  }

  return (
    <div className="max-w-2xl mx-auto p-4">
      <h1 className="text-2xl font-bold text-[#111827] mb-4">Friends activity</h1>
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#6B7280]" />
        <Input
          placeholder="Search by name (min 2 chars)"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-9"
        />
      </div>
      {debouncedSearch && (
        <Card className="mb-4">
          <CardContent className="p-2">
            {searchResults.length === 0 ? (
              <p className="text-sm text-[#6B7280] p-2">No users found.</p>
            ) : (
              <ul className="space-y-1">
                {searchResults.map((u) => (
                  <li key={u.uid} className="flex items-center justify-between p-2 rounded hover:bg-[#F9FAFB]">
                    <Link to={`/profile/${u.uid}`} className="flex items-center gap-2">
                      {u.photoURL ? (
                        <img src={u.photoURL} alt="" className="h-8 w-8 rounded-full" />
                      ) : (
                        <div className="h-8 w-8 rounded-full bg-[#E5E7EB] flex items-center justify-center">
                          <User className="h-4 w-4 text-[#6B7280]" />
                        </div>
                      )}
                      <span className="font-medium text-[#111827]">{u.displayName}</span>
                    </Link>
                    {u.uid !== user?.uid && (
                      <Button
                        size="sm"
                        variant={followingSet.has(u.uid) ? 'secondary' : 'default'}
                        onClick={() => handleFollow(u.uid)}
                      >
                        {followingSet.has(u.uid) ? 'Unfollow' : 'Follow'}
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      )}
      {following.length === 0 && !debouncedSearch ? (
        <p className="text-[#6B7280]">Follow people from their profile to see their event activity here.</p>
      ) : isLoading ? (
        <div className="space-y-2">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-20 rounded-lg" />
          ))}
        </div>
      ) : feed.length === 0 ? (
        <p className="text-[#6B7280]">No recent activity from people you follow.</p>
      ) : (
        <ul className="space-y-2">
          {feed.map((item, i) => (
            <Card key={item.rsvp?.eventId + i}>
              <CardContent className="p-4 flex items-center gap-3">
                {item.user?.photoURL ? (
                  <img src={item.user.photoURL} alt="" className="h-10 w-10 rounded-full" />
                ) : (
                  <div className="h-10 w-10 rounded-full bg-[#E5E7EB] flex items-center justify-center">
                    <User className="h-5 w-5 text-[#6B7280]" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <Link to={`/profile/${item.user?.uid}`} className="font-medium text-[#1A56DB] hover:underline">
                    {item.user?.displayName}
                  </Link>
                  <span className="text-[#6B7280]"> is going to </span>
                  <Link to={`/events/${item.event?.eventId}`} className="font-medium text-[#1A56DB] hover:underline">
                    {item.event?.title}
                  </Link>
                  <p className="text-xs text-[#6B7280] mt-0.5">
                    {item.rsvp?.timestamp?.toDate
                      ? formatDistanceToNow(item.rsvp.timestamp.toDate(), { addSuffix: true })
                      : ''}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </ul>
      )}
    </div>
  )
}
