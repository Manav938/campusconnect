import {
  doc,
  getDoc,
  getDocs,
  setDoc,
  deleteDoc,
  collection,
  query,
  where,
  orderBy,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore'
import { db } from './config'

function followDocId(followerId, followeeId) {
  return `${followerId}_${followeeId}`
}

export async function followUser(followerId, followeeId) {
  const followId = followDocId(followerId, followeeId)
  const followRef = doc(db, 'follows', followId)
  const followerRef = doc(db, 'users', followerId)
  const followeeRef = doc(db, 'users', followeeId)

  const batch = writeBatch(db)
  await setDoc(followRef, {
    followId,
    followerId,
    followeeId,
    timestamp: serverTimestamp(),
  })
  const followerSnap = await getDoc(followerRef)
  const followeeSnap = await getDoc(followeeRef)
  const fc = followerSnap.data()?.followingCount ?? 0
  const fec = followeeSnap.data()?.followerCount ?? 0
  batch.update(followerRef, { followingCount: fc + 1 })
  batch.update(followeeRef, { followerCount: fec + 1 })
  await batch.commit()
}

export async function unfollowUser(followerId, followeeId) {
  const followId = followDocId(followerId, followeeId)
  const followRef = doc(db, 'follows', followId)
  const followerRef = doc(db, 'users', followerId)
  const followeeRef = doc(db, 'users', followeeId)

  await deleteDoc(followRef)
  const batch = writeBatch(db)
  const followerSnap = await getDoc(followerRef)
  const followeeSnap = await getDoc(followeeRef)
  const fc = Math.max(0, (followerSnap.data()?.followingCount ?? 1) - 1)
  const fec = Math.max(0, (followeeSnap.data()?.followerCount ?? 1) - 1)
  batch.update(followerRef, { followingCount: fc })
  batch.update(followeeRef, { followerCount: fec })
  await batch.commit()
}

export async function getFollowing(userId) {
  const q = query(
    collection(db, 'follows'),
    where('followerId', '==', userId),
    orderBy('timestamp', 'desc')
  )
  const snap = await getDocs(q)
  return snap.docs.map((d) => d.data().followeeId)
}

export async function isFollowing(followerId, followeeId) {
  const ref = doc(db, 'follows', followDocId(followerId, followeeId))
  const snap = await getDoc(ref)
  return snap.exists()
}
