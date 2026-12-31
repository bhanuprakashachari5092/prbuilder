import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  sendPasswordResetEmail,
  applyActionCode,
  confirmPasswordReset,
  verifyPasswordResetCode,
  sendEmailVerification,
  updateProfile as firebaseUpdateProfile,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  onAuthStateChanged,
  type ActionCodeSettings,
  type User as FirebaseUser,
} from 'firebase/auth'
import { auth, isFirebaseConfigured } from '../lib/firebase.ts'

export interface AppUser {
  id: string
  uid: string
  email: string | null
  displayName: string | null
  photoURL: string | null
  /** The photo on the linked Google account, if there is one. */
  googlePhotoURL?: string | null
  emailVerified: boolean
  created_at: string
  user_metadata: {
    display_name?: string
    full_name?: string
    name?: string
    avatar_url?: string | null
    picture?: string | null
    headline?: string
    role?: string
    [key: string]: unknown
  }
  app_metadata: {
    provider?: string
    role?: string
    [key: string]: unknown
  }
}

export interface AppSession {
  user: AppUser
}

export interface AuthResponse<T = unknown> {
  data: T | null
  error: Error | null
}

export const VALID_APPLICATION_ROUTES = [
  'home',
  'dashboard',
  'builder',
  'resume',
  'portfolio',
  'publish',
  'portfolio-preview',
  'settings',
  'admin',
] as const

export type ValidApplicationRoute = (typeof VALID_APPLICATION_ROUTES)[number]

// Firebase announces a new account before its name can be saved, so the name typed
// at sign-up is kept here until then. Otherwise the profile is created without it.
let pendingDisplayName: string | null = null

export function toAppUser(fbUser: FirebaseUser): AppUser {
  const displayName = fbUser.displayName || pendingDisplayName
  const providerId = fbUser.providerData?.[0]?.providerId || 'password'
  return {
    id: fbUser.uid,
    uid: fbUser.uid,
    email: fbUser.email,
    displayName,
    photoURL: fbUser.photoURL,
    googlePhotoURL: fbUser.providerData?.find((p) => p.providerId === 'google.com')?.photoURL ?? null,
    emailVerified: fbUser.emailVerified,
    created_at: fbUser.metadata?.creationTime
      ? new Date(fbUser.metadata.creationTime).toISOString()
      : new Date().toISOString(),
    user_metadata: {
      display_name: displayName || undefined,
      full_name: displayName || undefined,
      name: displayName || undefined,
      avatar_url: fbUser.photoURL,
      picture: fbUser.photoURL,
    },
    app_metadata: {
      provider: providerId,
    },
  }
}

function mapFirebaseAuthError(err: unknown): Error {
  const code = (err as { code?: string })?.code || ''
  const message = (err as { message?: string })?.message || 'Authentication failed.'

  switch (code) {
    case 'auth/email-already-in-use':
      return new Error('An account with this email already exists. Please sign in instead.')
    case 'auth/invalid-email':
      return new Error('Please enter a valid email address.')
    case 'auth/weak-password':
      return new Error('Password should be at least 6 characters long.')
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return new Error('Invalid email or password. Please check your credentials and try again.')
    case 'auth/too-many-requests':
      return new Error('Too many attempts. Please wait a moment and try again.')
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
    case 'auth/user-cancelled':
      return new Error('Google sign-in was cancelled.')
    case 'auth/popup-blocked':
      return new Error('Your browser blocked the Google window. Allow pop-ups for this site, then try again.')
    case 'auth/network-request-failed':
      return new Error('Could not reach the server. Check your internet connection and try again.')
    case 'auth/user-disabled':
      return new Error('This account has been disabled. Please contact support.')
    case 'auth/account-exists-with-different-credential':
      return new Error('This email already has an account with a password. Sign in with your email and password.')
    case 'auth/operation-not-allowed':
      return new Error('This sign-in method is not turned on yet. Please try another one.')
    case 'auth/expired-action-code':
    case 'auth/invalid-action-code':
      return new Error('This link has expired or was already used. Please request a new one.')
    case 'auth/unauthorized-domain':
      return new Error('Google sign-in is not available on this web address. Please use email and password.')
    default:
      return err instanceof Error ? err : new Error(message)
  }
}

/**
 * Validates a redirect destination route, strictly mitigating open-redirect vulnerabilities.
 * Only permits known, safe internal application paths. Defaults to 'dashboard'.
 */
export function validateRedirectRoute(route: string | null | undefined): string {
  if (!route || typeof route !== 'string') return 'dashboard'
  const trimmed = route.trim()

  if (
    trimmed.includes('://') ||
    trimmed.startsWith('//') ||
    trimmed.startsWith('\\\\') ||
    trimmed.startsWith('javascript:') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('vbscript:') ||
    trimmed.includes('/') ||
    trimmed.includes('\\')
  ) {
    return 'dashboard'
  }

  const isKnown = VALID_APPLICATION_ROUTES.includes(trimmed as ValidApplicationRoute)
  if (!isKnown) return 'dashboard'

  if (trimmed === 'home') return 'dashboard'

  return trimmed
}

export const getAuthRedirectBaseUrl = (): string => {
  if (typeof window !== 'undefined' && window.location?.origin) {
    const origin = window.location.origin
    if (!origin.includes('prelevate') && !origin.includes('example.com')) {
      return origin
    }
  }
  const envUrl = import.meta.env.VITE_APP_URL
  if (
    envUrl &&
    typeof envUrl === 'string' &&
    envUrl.trim() &&
    !envUrl.includes('example.com') &&
    !envUrl.includes('prelevate')
  ) {
    return envUrl.trim().replace(/\/$/, '')
  }
  return 'https://www.prbuilder.xyz'
}

/** Sends an account email whose "Continue" button returns to this site. */
async function sendWithReturnLink(send: (settings?: ActionCodeSettings) => Promise<void>) {
  try {
    await send({ url: `${getAuthRedirectBaseUrl()}/auth` })
  } catch (err) {
    // This address is not on the project's allowed list: send the plain email instead.
    if (!String((err as { code?: string })?.code).includes('continue-uri')) throw err
    await send()
  }
}

export const authService = {
  /**
   * Register a new student account using email and password.
   */
  async signUp(
    email: string,
    password: string,
    displayName?: string,
  ): Promise<AuthResponse<{ user: AppUser | null; session: AppSession | null }>> {
    if (!isFirebaseConfigured()) {
      return {
        data: null,
        error: new Error('Firebase is not configured.'),
      }
    }

    const resolvedName = (displayName || email.split('@')[0] || 'Student Builder').trim()
    pendingDisplayName = resolvedName
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password)
      await firebaseUpdateProfile(cred.user, { displayName: resolvedName }).catch(() => {})
      // Not awaited: a slow email must not hold up the new account
      sendWithReturnLink((settings) => sendEmailVerification(cred.user, settings)).catch(() => {})

      const appUser = toAppUser(cred.user)
      return {
        data: {
          user: appUser,
          session: { user: appUser },
        },
        error: null,
      }
    } catch (err) {
      return { data: null, error: mapFirebaseAuthError(err) }
    } finally {
      pendingDisplayName = null
    }
  },

  /**
   * Authenticate student with email and password.
   */
  async signIn(
    email: string,
    password: string,
  ): Promise<AuthResponse<{ user: AppUser; session: AppSession }>> {
    if (!isFirebaseConfigured()) {
      return {
        data: null,
        error: new Error('Firebase is not configured.'),
      }
    }

    try {
      const cred = await signInWithEmailAndPassword(auth, email, password)
      const appUser = toAppUser(cred.user)
      return {
        data: {
          user: appUser,
          session: { user: appUser },
        },
        error: null,
      }
    } catch (err) {
      return { data: null, error: mapFirebaseAuthError(err) }
    }
  },

  /**
   * Sign out current student session.
   */
  async signOut(): Promise<{ error: Error | null }> {
    if (!isFirebaseConfigured()) {
      return { error: null }
    }
    try {
      await firebaseSignOut(auth)
      return { error: null }
    } catch (err) {
      return { error: mapFirebaseAuthError(err) }
    }
  },

  /**
   * Request password reset email.
   */
  async resetPassword(email: string): Promise<{ error: Error | null }> {
    if (!isFirebaseConfigured()) {
      return {
        error: new Error('Firebase is not configured. Password reset is not available.'),
      }
    }

    try {
      await sendWithReturnLink((settings) => sendPasswordResetEmail(auth, email, settings))
      return { error: null }
    } catch (err) {
      // Never reveal whether an email address has an account
      if ((err as { code?: string })?.code === 'auth/user-not-found') return { error: null }
      return { error: mapFirebaseAuthError(err) }
    }
  },

  /**
   * Checks the code from a password reset email and returns the account it belongs to.
   */
  async checkResetCode(code: string): Promise<{ email: string | null; error: Error | null }> {
    try {
      return { email: await verifyPasswordResetCode(auth, code), error: null }
    } catch (err) {
      return { email: null, error: mapFirebaseAuthError(err) }
    }
  },

  /**
   * Sets a new password using the code from a password reset email.
   */
  async completePasswordReset(code: string, password: string): Promise<{ error: Error | null }> {
    try {
      await confirmPasswordReset(auth, code, password)
      return { error: null }
    } catch (err) {
      return { error: mapFirebaseAuthError(err) }
    }
  },

  /**
   * Confirms an email address using the code from a verification email.
   */
  async verifyEmail(code: string): Promise<{ error: Error | null }> {
    try {
      await applyActionCode(auth, code)
      await auth.currentUser?.reload()
      return { error: null }
    } catch (err) {
      return { error: mapFirebaseAuthError(err) }
    }
  },

  /**
   * Re-reads the signed-in account, for example after its email was verified in another tab.
   */
  async reloadUser(): Promise<AppUser | null> {
    try {
      await auth.currentUser?.reload()
      // The database rules read email_verified from the token, so fetch a fresh one
      await auth.currentUser?.getIdToken(true)
    } catch {
      // Offline: keep what we have
    }
    return auth.currentUser ? toAppUser(auth.currentUser) : null
  },

  /**
   * Resend signup verification confirmation email.
   */
  async resendVerificationEmail(): Promise<{ error: Error | null }> {
    if (!isFirebaseConfigured() || !auth.currentUser) {
      return {
        error: new Error('Please sign in first to resend the verification email.'),
      }
    }

    try {
      const { currentUser } = auth
      await sendWithReturnLink((settings) => sendEmailVerification(currentUser, settings))
      return { error: null }
    } catch (err) {
      return { error: mapFirebaseAuthError(err) }
    }
  },

  /**
   * Authenticate student with Google OAuth via Firebase popup.
   */
  async signInWithGoogle(options?: { targetRoute?: string }): Promise<{
    user?: AppUser
    targetRoute?: string
    error: Error | null
  }> {
    if (!isFirebaseConfigured()) {
      return {
        error: new Error('Firebase is not configured.'),
      }
    }

    const targetRoute = validateRedirectRoute(options?.targetRoute)
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('prbuilder_auth_redirect', targetRoute)
      } catch {
        // ignore
      }
    }

    try {
      const provider = new GoogleAuthProvider()
      provider.setCustomParameters({ prompt: 'select_account' })
      const cred = await signInWithPopup(auth, provider)
      return {
        user: toAppUser(cred.user),
        targetRoute,
        error: null,
      }
    } catch (err) {
      const code = (err as { code?: string })?.code || ''
      if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') {
        try {
          const provider = new GoogleAuthProvider()
          provider.setCustomParameters({ prompt: 'select_account' })
          await signInWithRedirect(auth, provider)
          return { targetRoute, error: null }
        } catch (redirectErr) {
          return { error: mapFirebaseAuthError(redirectErr) }
        }
      }
      return { error: mapFirebaseAuthError(err) }
    }
  },

  parseOAuthCallback(): {
    isCallback: boolean
    hasError: boolean
    errorMessage: string | null
    targetRoute: string
  } {
    if (typeof window === 'undefined') {
      return { isCallback: false, hasError: false, errorMessage: null, targetRoute: 'dashboard' }
    }

    const pathname = window.location.pathname
    const searchParams = new URLSearchParams(window.location.search)
    const isCallbackPath = pathname === '/auth/callback' || pathname.startsWith('/auth/callback')

    if (!isCallbackPath) {
      return { isCallback: false, hasError: false, errorMessage: null, targetRoute: 'dashboard' }
    }

    let rawTarget = searchParams.get('redirect') || ''
    if (!rawTarget) {
      try {
        rawTarget = localStorage.getItem('prbuilder_auth_redirect') || 'dashboard'
      } catch {
        rawTarget = 'dashboard'
      }
    }

    return {
      isCallback: true,
      hasError: false,
      errorMessage: null,
      targetRoute: validateRedirectRoute(rawTarget),
    }
  },

  /** Reads the action carried by an account email link, if the current address is one. */
  parseAuthUrl(): {
    isOAuthCallback: boolean
    isRecovery: boolean
    isSignupConfirmation: boolean
    code: string | null
  } {
    if (typeof window === 'undefined') {
      return { isOAuthCallback: false, isRecovery: false, isSignupConfirmation: false, code: null }
    }
    const params = new URLSearchParams(window.location.search)
    const code = params.get('oobCode')
    const mode = code ? params.get('mode') : null
    return {
      isOAuthCallback: window.location.pathname.startsWith('/auth/callback'),
      isRecovery: mode === 'resetPassword',
      isSignupConfirmation: mode === 'verifyEmail',
      code,
    }
  },

  /**
   * Fetch current active session.
   */
  async getSession(): Promise<{ session: AppSession | null; error: Error | null }> {
    if (!isFirebaseConfigured()) {
      return { session: null, error: null }
    }
    try {
      await getRedirectResult(auth).catch(() => null)
      await auth.authStateReady()
      const fbUser = auth.currentUser
      if (!fbUser) return { session: null, error: null }
      return { session: { user: toAppUser(fbUser) }, error: null }
    } catch (err) {
      return { session: null, error: mapFirebaseAuthError(err) }
    }
  },

  /**
   * Fetch current user details.
   */
  async getCurrentUser(): Promise<AppUser | null> {
    if (!isFirebaseConfigured()) {
      return null
    }
    await auth.authStateReady()
    return auth.currentUser ? toAppUser(auth.currentUser) : null
  },

  /**
   * Subscribe to auth state transitions.
   */
  onAuthStateChange(callback: (event: string, session: AppSession | null) => void) {
    if (!isFirebaseConfigured()) {
      return { unsubscribe: () => {} }
    }

    let previousUid: string | null = null
    const unsubscribe = onAuthStateChanged(auth, (fbUser) => {
      if (fbUser) {
        const appUser = toAppUser(fbUser)
        const event = previousUid ? 'TOKEN_REFRESHED' : 'SIGNED_IN'
        previousUid = fbUser.uid
        callback(event, { user: appUser })
      } else {
        const event = previousUid ? 'SIGNED_OUT' : 'INITIAL_SESSION'
        previousUid = null
        callback(event, null)
      }
    })

    return { unsubscribe }
  },
}
