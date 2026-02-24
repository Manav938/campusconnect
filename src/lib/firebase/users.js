import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  query,
  where,
  orderBy,
  limit,
  getDocs,
  serverTimestamp,
} from 'firebase/firestore'
import { db } from './config'

export async function createUserProfile(uid, data) {
  const ref = doc(db, 'users', uid)
  await setDoc(ref, {
    uid,
    displayName: data.displayName || '',
    email: data.email || '',
    photoURL: data.photoURL || null,
    studentId: '',
    course: '',
    year: 1,
    department: '',
    role: 'student',
    createdAt: serverTimestamp(),
    onboarded: false,
    followingCount: 0,
    followerCount: 0,
  })
}

export async function updateUserProfile(uid, data) {
  const ref = doc(db, 'users', uid)
  await updateDoc(ref, {
    ...data,
    onboarded: true,
  })
}

export async function getUserProfile(uid) {
  const ref = doc(db, 'users', uid)
  const snap = await getDoc(ref)
  if (!snap.exists()) return null
  return { id: snap.id, ...snap.data() }
}

export async function searchUsers(searchQuery) {
  if (!searchQuery || searchQuery.length < 2) return []
  const q = query(
    collection(db, 'users'),
    orderBy('displayName'),
    where('displayName', '>=', searchQuery),
    where('displayName', '<=', searchQuery + '\uf8ff'),
    limit(10)
  )
  const snap = await getDocs(q)
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export async function updateUserRole(uid, role) {
  const ref = doc(db, 'users', uid)
  await updateDoc(ref, { role })
}
