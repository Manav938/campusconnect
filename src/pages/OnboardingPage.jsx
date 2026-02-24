import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useAuthStore } from '@/stores/authStore'
import { createUserProfile, updateUserProfile } from '@/lib/firebase/users'
import toast from 'react-hot-toast'

const COURSES = ['B.Tech Computer Science', 'B.Tech CSE', 'B.Tech ECE', 'B.Com', 'BBA', 'Other']
const DEPARTMENTS = ['Engineering', 'Commerce', 'Management', 'Other']
const YEARS = [1, 2, 3, 4]

export function OnboardingPage() {
  const { user } = useAuthStore()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    studentId: '',
    course: COURSES[0],
    year: 1,
    department: DEPARTMENTS[0],
  })

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!user?.uid) return
    if (!form.studentId.trim()) {
      toast.error('Student ID is required')
      return
    }
    setLoading(true)
    try {
      const userDoc = await import('@/lib/firebase/users').then((m) => m.getUserProfile(user.uid))
      if (!userDoc) {
        await createUserProfile(user.uid, {
          displayName: user.displayName || '',
          email: user.email || '',
          photoURL: user.photoURL || null,
        })
      }
      await updateUserProfile(user.uid, {
        studentId: form.studentId.trim(),
        course: form.course,
        year: Number(form.year),
        department: form.department,
      })
      useAuthStore.getState().setOnboarded(true)
      toast.success('Profile saved')
      navigate('/home')
    } catch (err) {
      toast.error(err.message || 'Failed to save')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F9FAFB] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-xl border border-[#E5E7EB] p-6 shadow-sm">
        <h1 className="text-xl font-semibold text-[#111827] mb-4">Complete your profile</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="studentId">Student ID *</Label>
            <Input
              id="studentId"
              value={form.studentId}
              onChange={(e) => setForm((f) => ({ ...f, studentId: e.target.value }))}
              placeholder="e.g. 12345"
              required
            />
          </div>
          <div>
            <Label>Course</Label>
            <Select value={form.course} onValueChange={(v) => setForm((f) => ({ ...f, course: v }))}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {COURSES.map((c) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Year</Label>
            <Select value={String(form.year)} onValueChange={(v) => setForm((f) => ({ ...f, year: Number(v) }))}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {YEARS.map((y) => (
                  <SelectItem key={y} value={String(y)}>Year {y}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Department</Label>
            <Select value={form.department} onValueChange={(v) => setForm((f) => ({ ...f, department: v }))}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {DEPARTMENTS.map((d) => (
                  <SelectItem key={d} value={d}>{d}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Saving...' : 'Continue'}
          </Button>
        </form>
      </div>
    </div>
  )
}
