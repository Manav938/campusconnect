import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'
import { createEvent } from '@/lib/firebase/events'
import { createNotification } from '@/lib/firebase/notifications'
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
import toast from 'react-hot-toast'

const CATEGORIES = ['Technical', 'Cultural', 'Sports', 'Placement', 'Workshop', 'Other']
const MAX_BANNER_MB = 2

export function CreateEventPage() {
  const { user } = useAuthStore()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: CATEGORIES[0],
    eventDate: '',
    eventTime: '',
    venue: '',
    mapsUrl: '',
    organizerName: user?.displayName || '',
  })
  const [bannerFile, setBannerFile] = useState(null)

  const handleFile = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > MAX_BANNER_MB * 1024 * 1024) {
      toast.error(`Image must be under ${MAX_BANNER_MB}MB`)
      return
    }
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image (JPG/PNG)')
      return
    }
    setBannerFile(file)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title.trim()) {
      toast.error('Title is required')
      return
    }
    if (!form.description.trim()) {
      toast.error('Description is required')
      return
    }
    if (!form.eventDate) {
      toast.error('Date is required')
      return
    }
    const d = new Date(form.eventDate + (form.eventTime ? 'T' + form.eventTime : ''))
    if (d <= new Date()) {
      toast.error('Event must be in the future')
      return
    }
    setLoading(true)
    try {
      const eventId = await createEvent({
        ...form,
        title: form.title.slice(0, 100),
        description: form.description.slice(0, 2000),
        eventDate: d,
        organizerId: user.uid,
        organizerName: form.organizerName || user.displayName,
        bannerFile: bannerFile || undefined,
      })
      await createNotification({
        userId: user.uid,
        message: `New event posted: ${form.title}`,
        eventId,
        type: 'new_event',
      })
      toast.success('Event created')
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.message || 'Failed to create event')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-xl mx-auto p-4">
      <h1 className="text-2xl font-bold text-[#111827] mb-4">Create event</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label htmlFor="title">Title *</Label>
          <Input
            id="title"
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            maxLength={100}
            placeholder="Event title"
            required
          />
        </div>
        <div>
          <Label htmlFor="description">Description *</Label>
          <textarea
            id="description"
            className="flex min-h-[120px] w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm"
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            maxLength={2000}
            placeholder="Describe your event"
            required
          />
        </div>
        <div>
          <Label>Category</Label>
          <Select value={form.category} onValueChange={(v) => setForm((f) => ({ ...f, category: v }))}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="eventDate">Date *</Label>
            <Input
              id="eventDate"
              type="date"
              value={form.eventDate}
              onChange={(e) => setForm((f) => ({ ...f, eventDate: e.target.value }))}
              required
            />
          </div>
          <div>
            <Label htmlFor="eventTime">Time</Label>
            <Input
              id="eventTime"
              type="time"
              value={form.eventTime}
              onChange={(e) => setForm((f) => ({ ...f, eventTime: e.target.value }))}
            />
          </div>
        </div>
        <div>
          <Label htmlFor="venue">Venue *</Label>
          <Input
            id="venue"
            value={form.venue}
            onChange={(e) => setForm((f) => ({ ...f, venue: e.target.value }))}
            placeholder="Venue name"
            required
          />
        </div>
        <div>
          <Label htmlFor="mapsUrl">Google Maps URL</Label>
          <Input
            id="mapsUrl"
            type="url"
            value={form.mapsUrl}
            onChange={(e) => setForm((f) => ({ ...f, mapsUrl: e.target.value }))}
            placeholder="https://maps.google.com/..."
          />
        </div>
        <div>
          <Label htmlFor="organizerName">Organizer name</Label>
          <Input
            id="organizerName"
            value={form.organizerName}
            onChange={(e) => setForm((f) => ({ ...f, organizerName: e.target.value }))}
          />
        </div>
        <div>
          <Label>Banner image (max 2MB)</Label>
          <Input type="file" accept="image/*" onChange={handleFile} />
        </div>
        <Button type="submit" disabled={loading}>
          {loading ? 'Publishing...' : 'Publish event'}
        </Button>
      </form>
    </div>
  )
}
