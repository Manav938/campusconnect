import {
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  collection,
  query,
  where,
  orderBy,
  runTransaction,
  serverTimestamp,
} from 'firebase/firestore'
import { db } from './config'
import { getEventById } from './events'

const RSVPS = 'rsvps'
const EVENTS = 'events'

function rsvpDocId(userId, eventId) {
  return `${userId}_${eventId}`
}

export async function toggleRsvp(userId, eventId) {
  const rsvpId = rsvpDocId(userId, eventId)
  const rsvpRef = doc(db, RSVPS, rsvpId)
  const eventRef = doc(db, EVENTS, eventId)

  return runTransaction(db, async (tx) => {
    const rsvpSnap = await tx.get(rsvpRef)
    const eventSnap = await tx.get(eventRef)
    if (!eventSnap.exists()) throw new Error('Event not found')
    const currentCount = eventSnap.data().rsvpCount ?? 0

    if (rsvpSnap.exists()) {
      const status = rsvpSnap.data().status
      if (status === 'going') {
        await tx.updateDoc(rsvpRef, { status: 'cancelled', timestamp: serverTimestamp() })
        await tx.updateDoc(eventRef, { rsvpCount: Math.max(0, currentCount - 1) })
        return 'cancelled'
      } else {
        await tx.updateDoc(rsvpRef, { status: 'going', timestamp: serverTimestamp() })
        await tx.updateDoc(eventRef, { rsvpCount: currentCount + 1 })
        return 'going'
      }
    } else {
      await tx.setDoc(rsvpRef, {
        rsvpId,
        userId,
        eventId,
        status: 'going',
        timestamp: serverTimestamp(),
      })
      await tx.updateDoc(eventRef, { rsvpCount: currentCount + 1 })
      return 'going'
    }
  })
}

export async function getUserRsvpStatus(userId, eventId) {
  const rsvpRef = doc(db, RSVPS, rsvpDocId(userId, eventId))
  const snap = await getDoc(rsvpRef)
  if (!snap.exists()) return null
  return snap.data().status
}

export async function getGoingEventIds(userId) {
  const q = query(
    collection(db, RSVPS),
    where('userId', '==', userId),
    where('status', '==', 'going')
  )
  const snap = await getDocs(q)
  return snap.docs.map((d) => d.data().eventId)
}

export async function getUserRsvpedEvents(userId) {
  const q = query(
    collection(db, RSVPS),
    where('userId', '==', userId),
    where('status', '==', 'going'),
    orderBy('timestamp', 'desc')
  )
  const snap = await getDocs(q)
  const eventIds = snap.docs.map((d) => d.data().eventId)
  const events = []
  for (const eid of eventIds) {
    const ev = await getEventById(eid)
    if (ev && ev.status !== 'deleted') events.push(ev)
  }
  events.sort((a, b) => (a.eventDate?.toMillis?.() ?? 0) - (b.eventDate?.toMillis?.() ?? 0))
  return events
}

export async function getEventRsvpList(eventId) {
  const q = query(
    collection(db, RSVPS),
    where('eventId', '==', eventId),
    where('status', '==', 'going'),
    orderBy('timestamp', 'desc')
  )
  const snap = await getDocs(q)
  return snap.docs.map((d) => d.data())
}

export async function getFriendsRsvps(followeeIds) {
  if (!followeeIds?.length) return []
  const { getDoc } = await import('firebase/firestore')
  const { getUserProfile } = await import('./users')
  const results = []
  for (const uid of followeeIds.slice(0, 10)) {
    const q = query(
      collection(db, RSVPS),
      where('userId', '==', uid),
      where('status', '==', 'going'),
      orderBy('timestamp', 'desc'),
      limit(5)
    )
    const snap = await getDocs(q)
    for (const d of snap.docs) {
      const rsvp = d.data()
      const event = await getEventById(rsvp.eventId)
      const user = await getUserProfile(uid)
      if (event && user) results.push({ rsvp, event, user })
        }
  }
  results.sort((a, b) => (b.rsvp.timestamp?.toMillis?.() ?? 0) - (a.rsvp.timestamp?.toMillis?.() ?? 0))
  return results.slice(0, 30)
}
