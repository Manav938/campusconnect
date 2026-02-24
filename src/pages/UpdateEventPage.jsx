import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'
import { getEventById, updateEvent } from '@/lib/firebase/events'
import { useQuery } from '@tanstack/react-query'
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
import { Timestamp } from 'firebase/firestore'

const CATEGORIES = ['Technical', 'Cultural', 'Sports', 'Placement', 'Workshop', 'Other']

export function UpdateEventPage() {
  const { eventId } = useParams()
  const { user } = useAuthStore()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [bannerFile, setBannerFile] = useState(null)

  const { data: event, isLoading } = useQuery({
    queryKey: ['event', eventId],
    queryFn: () => getEventById(eventId),
    enabled: !!eventId,
  })

  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'Technical',
    eventDate: '',
    eventTime: '',
    venue: '',
    mapsUrl: '',
    organizerName: '',
  })

  useEffect(() => {
    if (!event) return
    const d = event.eventDate?.toDate?.()
    setForm({
      title: event.title || '',
      description: event.description || '',
      category: event.category || 'Technical',
      eventDate: d ? d.toISOString().slice(0, 10) : '',
      eventTime: event.eventTime || '',
      venue: event.venue || '',
      mapsUrl: event.mapsUrl || '',
      organizerName: event.organizerName || '',
    })
  }, [event])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title.trim()) {
      toast.error('Title is required')
      return
    }
    const d = new Date(form.eventDate + (form.eventTime ? 'T' + form.eventTime : ''))
    setLoading(true)
    try {
      await updateEvent(eventId, {
        title: form.title.slice(0, 100),
        description: form.description.slice(0, 2000),
        category: form.category,
        eventDate: Timestamp.fromDate(d),
        eventTime: form.eventTime,
        venue: form.venue,
        mapsUrl: form.mapsUrl || null,
        organizerName: form.organizerName,
        ...(bannerFile && { bannerFile }),
      })
      toast.success('Event updated')
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.message || 'Failed to update')
    } finally {
      setLoading(false)
    }
  }

  if (isLoading || !event) {
    return <div className="max-w-xl mx-auto p-4">Loading...</div>
  }

  return (
    <div className="max-w-xl mx-auto p-4">
      <h1 className="text-2xl font-bold text-[#111827] mb-4">Edit event</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label htmlFor="title">Title *</Label>
          <Input
            id="title"
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            maxLength={100}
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
          <Label>New banner (optional, max 2MB)</Label>
          <Input
            type="file"
            accept="image/*"
            onChange={(e) => setBannerFile(e.target.files?.[0] || null)}
          />
        </div>
        <Button type="submit" disabled={loading}>
          {loading ? 'Saving...' : 'Save changes'}
        </Button>
      </form>
    </div>
  )
}
