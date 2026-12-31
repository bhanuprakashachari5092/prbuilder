import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react'
import { authService, type AppUser, type AppSession } from '../../services/authService.ts'
import { profileService, type Profile } from '../../services/profileService.ts'
import { isFirebaseConfigured } from '../../lib/firebase.ts'
import { isAdminAccount } from '../../lib/admin.ts'
import { claimLocalDrafts } from '../../lib/localDrafts.ts'
import { useApp } from './AppContext.ts'

export interface AuthContextType {
  user: AppUser | null
  session: AppSession | null
  profile: Profile | null
  isAdmin: boolean
  isLoading: boolean
  isConfigured: boolean
  refreshProfile: () => Promise<void>
  refreshUser: () => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { setCurrentRoute } = useApp()
  const [user, setUser] = useState<AppUser | null>(null)
  const [session, setSession] = useState<AppSession | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const isConfigured = isFirebaseConfigured()

  const currentUid = useRef<string | null>(null)

  const fetchProfile = useCallback(async (authUser: AppUser) => {
    try {
      const { data } = await profileService.syncProfileWithAuthUser(authUser)
      // Ignore a slow answer for someone who has since signed out
      if (data && currentUid.current === authUser.id) setProfile(data)
    } catch (err) {
      console.warn('Failed to fetch user profile:', err)
    }
  }, [])

  const refreshProfile = useCallback(async () => {
    if (user) await fetchProfile(user)
  }, [user, fetchProfile])

  const refreshUser = useCallback(async () => {
    const fresh = await authService.reloadUser()
    if (fresh) setUser(fresh)
  }, [])

  // One listener is the only source of truth: it fires on load, sign-in and sign-out.
  useEffect(() => {
    if (!isConfigured) {
      setIsLoading(false)
      return
    }

    const subscription = authService.onAuthStateChange((_event, newSession) => {
      const nextUser = newSession?.user ?? null
      const changed = currentUid.current !== (nextUser?.id ?? null)
      currentUid.current = nextUser?.id ?? null
      if (nextUser) claimLocalDrafts(nextUser.id)

      setSession(newSession)
      setUser(nextUser)
      if (changed) setProfile(null)
      setIsLoading(false)

      if (nextUser) fetchProfile(nextUser)
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [isConfigured, fetchProfile])

  const handleSignOut = async () => {
    const { error } = await authService.signOut()
    if (error) {
      console.error('Sign out failed:', error)
      return
    }
    setCurrentRoute('home')
  }

  const isAdmin = isAdminAccount(user)

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        profile,
        isAdmin,
        isLoading,
        isConfigured,
        refreshProfile,
        refreshUser,
        signOut: handleSignOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
