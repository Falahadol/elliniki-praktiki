import { FirebaseError } from 'firebase/app'
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type User,
} from 'firebase/auth'
import { doc, onSnapshot } from 'firebase/firestore'
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { auth, db } from '../firebase'
import type { UserProfile } from '../stats/model'

type AuthState = {
  user: User | null
  profile: UserProfile | null
  ready: boolean
  signIn: () => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthState | null>(null)

const errorsThatNeedRedirect = new Set(['auth/popup-blocked', 'auth/operation-not-supported-in-this-environment'])
const errorsMeaningUserCancelled = new Set(['auth/popup-closed-by-user', 'auth/cancelled-popup-request'])

async function signInWithGoogle() {
  const provider = new GoogleAuthProvider()
  try {
    await signInWithPopup(auth, provider)
  } catch (error) {
    if (!(error instanceof FirebaseError)) throw error
    if (errorsMeaningUserCancelled.has(error.code)) return
    if (!errorsThatNeedRedirect.has(error.code)) throw error
    await signInWithRedirect(auth, provider)
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loadedProfile, setLoadedProfile] = useState<{ uid: string; data: UserProfile | null } | null>(null)
  const [ready, setReady] = useState(false)
  const profile = user && loadedProfile?.uid === user.uid ? loadedProfile.data : null

  useEffect(
    () =>
      onAuthStateChanged(auth, (next) => {
        setUser(next)
        setReady(true)
      }),
    [],
  )

  useEffect(() => {
    if (!user) return
    return onSnapshot(doc(db, 'users', user.uid), (snapshot) => {
      setLoadedProfile({ uid: user.uid, data: (snapshot.data() as UserProfile | undefined) ?? null })
    })
  }, [user])

  return (
    <AuthContext.Provider value={{ user, profile, ready, signIn: signInWithGoogle, signOut: () => signOut(auth) }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthState {
  const state = useContext(AuthContext)
  if (!state) throw new Error('useAuth вне AuthProvider')
  return state
}
