import {
  signInWithPopup,
  GoogleAuthProvider,
  signOut as firebaseSignOut,
  onAuthStateChanged as firebaseOnAuthStateChanged,
} from 'firebase/auth'
import { auth } from './config'

const RAW_UNIVERSITY_DOMAIN = import.meta.env.VITE_UNIVERSITY_DOMAIN || '@university.edu'
const UNIVERSITY_DOMAIN = RAW_UNIVERSITY_DOMAIN.startsWith('@')
  ? RAW_UNIVERSITY_DOMAIN
  : `@${RAW_UNIVERSITY_DOMAIN}`
const HOSTED_DOMAIN = UNIVERSITY_DOMAIN.slice(1)

export async function signInWithGoogle() {
  const provider = new GoogleAuthProvider()
  provider.setCustomParameters({
    hd: HOSTED_DOMAIN,
    prompt: 'select_account',
  })
  const result = await signInWithPopup(auth, provider)
  const email = result.user?.email || ''
  if (!email.endsWith(UNIVERSITY_DOMAIN)) {
    await firebaseSignOut(auth)
    const err = new Error('Please sign in with your university email')
    err.code = 'invalid-domain'
    throw err
  }
  return {
    user: result.user,
    isNewUser: result.user?.metadata?.creationTime === result.user?.metadata?.lastSignInTime,
  }
}

export function signOut() {
  return firebaseSignOut(auth)
}

export function onAuthStateChanged(callback) {
  return firebaseOnAuthStateChanged(auth, callback)
}
