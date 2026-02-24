import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  onSnapshot,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore'
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'
import { db, storage } from './config'

const EVENTS = 'events'

export async function getUpcomingEvents(filters = {}) {
  const { category, limitCount = 20, lastDoc } = filters
  let q = query(
    collection(db, EVENTS),
    where('status', '==', 'upcoming'),
    orderBy('eventDate', 'asc'),
    limit(limitCount)
  )
  if (category) {
    q = query(
      collection(db, EVENTS),
      where('status', '==', 'upcoming'),
      where('category', '==', category),
      orderBy('eventDate', 'asc'),
      limit(limitCount)
    )
  }
  if (lastDoc) q = query(q, startAfter(lastDoc))
  const snap = await getDocs(q)
  const events = snap.docs.map((d) => ({ id: d.id, ...d.data(), eventId: d.id }))
  return { events, lastDoc: snap.docs[snap.docs.length - 1] }
}

export async function getPastEvents(limitCount = 20) {
  const q = query(
    collection(db, EVENTS),
    where('status', '==', 'past'),
    orderBy('eventDate', 'desc'),
    limit(limitCount)
  )
  const snap = await getDocs(q)
  return snap.docs.map((d) => ({ id: d.id, ...d.data(), eventId: d.id }))
}

export async function getEventById(eventId) {
  const ref = doc(db, EVENTS, eventId)
  const snap = await getDoc(ref)
  if (!snap.exists()) return null
  return { id: snap.id, ...snap.data(), eventId: snap.id }
}

export async function getEventsByOrganizer(uid) {
  const q = query(
    collection(db, EVENTS),
    where('organizerId', '==', uid),
    orderBy('createdAt', 'desc')
  )
  const snap = await getDocs(q)
  return snap.docs.map((d) => ({ id: d.id, ...d.data(), eventId: d.id }))
}

async function uploadBanner(file, eventId) {
  const path = `events/${eventId}/${Date.now()}_${file.name}`
  const storageRef = ref(storage, path)
  await uploadBytes(storageRef, file)
  return { url: await getDownloadURL(storageRef), path }
}

export async function createEvent(data) {
  const { bannerFile, ...eventData } = data
  const payload = {
    ...eventData,
    eventDate: eventData.eventDate instanceof Date
      ? Timestamp.fromDate(eventData.eventDate)
      : eventData.eventDate,
    eventId: '',
    status: 'upcoming',
    rsvpCount: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }
  const docRef = await addDoc(collection(db, EVENTS), payload)
  const eventId = docRef.id
  let bannerUrl = null
  let bannerPath = null
  if (bannerFile) {
    const res = await uploadBanner(bannerFile, eventId)
    bannerUrl = res.url
    bannerPath = res.path
  }
  await updateDoc(docRef, {
    eventId,
    bannerUrl: bannerUrl || null,
    bannerPath: bannerPath || null,
  })
  return eventId
}

export async function updateEvent(eventId, data) {
  const ref = doc(db, EVENTS, eventId)
  const updates = { ...data, updatedAt: serverTimestamp() }
  if (data.bannerFile) {
    const res = await uploadBanner(data.bannerFile, eventId)
    updates.bannerUrl = res.url
    updates.bannerPath = res.path
    delete updates.bannerFile
  }
  await updateDoc(ref, updates)
}

export async function deleteEvent(eventId) {
  const ref = doc(db, EVENTS, eventId)
  await updateDoc(ref, { status: 'deleted', updatedAt: serverTimestamp() })
}

export function subscribeToEventCount(eventId, callback) {
  const ref = doc(db, EVENTS, eventId)
  return onSnapshot(ref, (snap) => {
    if (snap.exists()) callback(snap.data().rsvpCount ?? 0)
  })
}
