import {
  collection,
  doc,
  addDoc,
  updateDoc,
  query,
  where,
  orderBy,
  limit,
  getDocs,
  writeBatch,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore'
import { db } from './config'

export function subscribeToUnreadCount(userId, callback) {
  const q = query(
    collection(db, 'notifications'),
    where('userId', '==', userId),
    where('read', '==', false)
  )
  return onSnapshot(q, (snap) => callback(snap.size))
}

export async function getNotifications(userId) {
  const q = query(
    collection(db, 'notifications'),
    where('userId', '==', userId),
    orderBy('timestamp', 'desc'),
    limit(50)
  )
  const snap = await getDocs(q)
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export async function markAsRead(notifId) {
  const ref = doc(db, 'notifications', notifId)
  await updateDoc(ref, { read: true })
}

export async function markAllAsRead(userId) {
  const q = query(
    collection(db, 'notifications'),
    where('userId', '==', userId),
    where('read', '==', false)
  )
  const snap = await getDocs(q)
  const batch = writeBatch(db)
  snap.docs.forEach((d) => batch.update(d.ref, { read: true }))
  await batch.commit()
}

export async function createNotification(data) {
  await addDoc(collection(db, 'notifications'), {
    ...data,
    read: false,
    timestamp: serverTimestamp(),
  })
}
