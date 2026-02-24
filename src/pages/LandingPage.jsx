import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { signInWithGoogle } from '@/lib/firebase/auth'
import { getUserProfile } from '@/lib/firebase/users'
import toast from 'react-hot-toast'
import { useState } from 'react'

export function LandingPage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)

  const handleSignIn = async () => {
    setLoading(true)
    try {
      const { user } = await signInWithGoogle()
      toast.success('Signed in successfully')
      const profile = await getUserProfile(user.uid)
      navigate(profile?.onboarded ? '/home' : '/onboarding')
    } catch (err) {
      toast.error(err.code === 'invalid-domain' ? 'Please use your university email' : err.message || 'Sign-in failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#F9FAFB] px-4">
      <div className="text-center max-w-md">
        <h1 className="text-3xl font-bold text-[#111827] mb-2">CampusConnect</h1>
        <p className="text-[#6B7280] mb-8">
          The single source of truth for every campus event — where no student misses out.
        </p>
        <Button
          size="lg"
          onClick={handleSignIn}
          disabled={loading}
          className="w-full max-w-xs"
        >
          {loading ? 'Signing in...' : 'Sign in with Google'}
        </Button>
        <p className="text-xs text-[#6B7280] mt-4">
          Use your university email (@university.edu) to sign in.
        </p>
      </div>
    </div>
  )
}
