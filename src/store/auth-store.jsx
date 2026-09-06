/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState } from 'react'

const AuthContext = createContext(null)
const STORAGE_KEY = 'match-tracker-auth-session-v1'
const emptySession = {
  isAuthenticated: false,
  name: '',
  email: '',
  userDob: '',
  userPob: '',
  userTob: '',
  userBirthStar: '',
  userGothram: '',
  userCaste: '',
  userSubCaste: '',
}

function readStoredSession() {
  if (typeof window === 'undefined') {
    return emptySession
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY)

    if (!raw) {
      return emptySession
    }

    const parsed = JSON.parse(raw)

    if (!parsed || typeof parsed !== 'object') {
      return emptySession
    }

    return {
      isAuthenticated: Boolean(parsed.isAuthenticated),
      name: typeof parsed.name === 'string' ? parsed.name : '',
      email: typeof parsed.email === 'string' ? parsed.email : '',
      userDob: typeof parsed.userDob === 'string' ? parsed.userDob : '',
      userPob: typeof parsed.userPob === 'string' ? parsed.userPob : '',
      userTob: typeof parsed.userTob === 'string' ? parsed.userTob : '',
      userBirthStar: typeof parsed.userBirthStar === 'string' ? parsed.userBirthStar : '',
      userGothram: typeof parsed.userGothram === 'string' ? parsed.userGothram : '',
      userCaste: typeof parsed.userCaste === 'string' ? parsed.userCaste : '',
      userSubCaste: typeof parsed.userSubCaste === 'string' ? parsed.userSubCaste : '',
    }
  } catch {
    return emptySession
  }
}

function inferNameFromEmail(email) {
  if (!email || !email.includes('@')) {
    return 'User'
  }

  const firstPart = email.split('@')[0].trim()

  if (!firstPart) {
    return 'User'
  }

  return firstPart
    .replace(/[._-]+/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase())
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readStoredSession)

  const persistSession = (nextSession) => {
    setSession(nextSession)

    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSession))
    }
  }

  const login = ({ name, email }) => {
    const safeEmail = String(email || '').trim()
    const safeName = String(name || '').trim() || inferNameFromEmail(safeEmail)

    persistSession({
      ...session,
      isAuthenticated: true,
      name: safeName,
      email: safeEmail,
    })
  }

  const signup = ({ name, email, userDob, userPob, userTob, userBirthStar, userGothram, userCaste, userSubCaste }) => {
    const safeEmail = String(email || '').trim()
    const safeName = String(name || '').trim() || inferNameFromEmail(safeEmail)

    persistSession({
      ...session,
      isAuthenticated: true,
      name: safeName,
      email: safeEmail,
      userDob: typeof userDob === 'string' ? userDob.trim() : session.userDob,
      userPob: typeof userPob === 'string' ? userPob.trim() : session.userPob,
      userTob: typeof userTob === 'string' ? userTob.trim() : session.userTob,
      userBirthStar: typeof userBirthStar === 'string' ? userBirthStar.trim() : session.userBirthStar,
      userGothram: typeof userGothram === 'string' ? userGothram.trim() : session.userGothram,
      userCaste: typeof userCaste === 'string' ? userCaste.trim() : session.userCaste,
      userSubCaste: typeof userSubCaste === 'string' ? userSubCaste.trim() : session.userSubCaste,
    })
  }

  const updateProfile = ({ name, email, userDob, userPob, userTob, userBirthStar, userGothram, userCaste, userSubCaste }) => {
    if (!session.isAuthenticated) {
      return
    }

    const safeEmail = String(email || '').trim()
    const safeName = String(name || '').trim() || inferNameFromEmail(safeEmail)

    persistSession({
      ...session,
      name: safeName,
      email: safeEmail,
      userDob: typeof userDob === 'string' ? userDob.trim() : session.userDob,
      userPob: typeof userPob === 'string' ? userPob.trim() : session.userPob,
      userTob: typeof userTob === 'string' ? userTob.trim() : session.userTob,
      userBirthStar: typeof userBirthStar === 'string' ? userBirthStar.trim() : session.userBirthStar,
      userGothram: typeof userGothram === 'string' ? userGothram.trim() : session.userGothram,
      userCaste: typeof userCaste === 'string' ? userCaste.trim() : session.userCaste,
      userSubCaste: typeof userSubCaste === 'string' ? userSubCaste.trim() : session.userSubCaste,
    })
  }

  const logout = () => {
    const nextSession = emptySession
    setSession(nextSession)

    if (typeof window !== 'undefined') {
      localStorage.removeItem(STORAGE_KEY)
    }
  }

  const value = {
    ...session,
    login,
    signup,
    updateProfile,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }

  return context
}
