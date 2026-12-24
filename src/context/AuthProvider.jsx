import { useEffect, useState } from 'react'
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, updateProfile, sendPasswordResetEmail } from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import { auth, db } from '../firebase/firebase'
import { AuthContext } from './authStore'

async function readAdminRole(uid) {
  const [adminRecord, profileRecord] = await Promise.all([
    getDoc(doc(db, 'admins', uid)),
    getDoc(doc(db, 'users', uid)),
  ])
  return adminRecord.exists() || profileRecord.data()?.role === 'admin'
}

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isReady, setIsReady] = useState(false)

  useEffect(() => onAuthStateChanged(auth, async (firebaseUser) => {
    if (!firebaseUser) {
      setUser(null)
      setIsReady(true)
      return
    }
    try {
      const isAdmin = await readAdminRole(firebaseUser.uid)
      setUser({
        id: firebaseUser.uid,
        name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Treat lover',
        email: firebaseUser.email || '',
        role: isAdmin ? 'admin' : 'customer',
      })
    } catch {
      setUser({ id: firebaseUser.uid, name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Treat lover', email: firebaseUser.email || '', role: 'customer' })
    } finally {
      setIsReady(true)
    }
  }), [])

  const login = async (email, password) => {
    const credential = await signInWithEmailAndPassword(auth, email, password)
    let isAdmin = false
    let roleCheckError = ''
    try { isAdmin = await readAdminRole(credential.user.uid) } catch (error) { roleCheckError = error.message }
    const nextUser = { id: credential.user.uid, name: credential.user.displayName || email.split('@')[0], email: credential.user.email || email, role: isAdmin ? 'admin' : 'customer', roleCheckError }
    setUser(nextUser)
    return nextUser
  }

  const signup = async (name, email, password) => {
    const credential = await createUserWithEmailAndPassword(auth, email, password)
    await updateProfile(credential.user, { displayName: name })
    const nextUser = { id: credential.user.uid, name, email: credential.user.email || email, role: 'customer' }
    setUser(nextUser)
    return nextUser
  }

  const logout = async () => {
    await signOut(auth)
    setUser(null)
  }
  const forgotPassword = async (email) => sendPasswordResetEmail(auth, email)
  const value = { user, isReady, login, signup, logout, forgotPassword }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
