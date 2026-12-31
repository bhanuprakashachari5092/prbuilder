import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app'
import { connectAuthEmulator, getAuth, type Auth } from 'firebase/auth'
import { connectFirestoreEmulator, getFirestore, type Firestore } from 'firebase/firestore'
import { getAnalytics, isSupported as isAnalyticsSupported, type Analytics } from 'firebase/analytics'

function envOrFallback(value: string | undefined, fallback: string, validator?: (v: string) => boolean): string {
  const cleaned = typeof value === 'string' ? value.trim().replace(/^['"]|['"]$/g, '') : ''
  if (!cleaned || cleaned.includes('your-') || cleaned.includes('here')) {
    return fallback
  }
  if (validator && !validator(cleaned)) {
    return fallback
  }
  return cleaned
}

const firebaseConfig = {
  apiKey: envOrFallback(
    import.meta.env.VITE_FIREBASE_API_KEY,
    'AIzaSyAikZuxeABzgc-XJUT1-VRyEZgLf7NZBeE',
    (v) => v.startsWith('AIza') && v.length >= 30,
  ),
  authDomain: envOrFallback(import.meta.env.VITE_FIREBASE_AUTH_DOMAIN, 'auth.prbuilder.xyz'),
  projectId: envOrFallback(import.meta.env.VITE_FIREBASE_PROJECT_ID, 'pr-builders'),
  storageBucket: envOrFallback(import.meta.env.VITE_FIREBASE_STORAGE_BUCKET, 'pr-builders.firebasestorage.app'),
  messagingSenderId: envOrFallback(import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID, '291777057582'),
  appId: envOrFallback(
    import.meta.env.VITE_FIREBASE_APP_ID,
    '1:291777057582:web:1a4eff14f6d8383769e0bf',
    (v) => v.includes(':web:'),
  ),
  measurementId: envOrFallback(import.meta.env.VITE_FIREBASE_MEASUREMENT_ID, 'G-YPSR2CJ9GR'),
}

export const FIRESTORE_DATABASE_ID = import.meta.env.VITE_FIRESTORE_DATABASE_ID || 'pr-builders-db'

export function isFirebaseConfigured(): boolean {
  return Boolean(firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId)
}

export const app: FirebaseApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig)
export const auth: Auth = getAuth(app)
export const db: Firestore = getFirestore(app, FIRESTORE_DATABASE_ID)

// Local testing only: set VITE_FIREBASE_EMULATORS=1 to use the Firebase emulators instead of the live project.
const useEmulators = import.meta.env.DEV && import.meta.env.VITE_FIREBASE_EMULATORS === '1'
if (useEmulators) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
  connectFirestoreEmulator(db, '127.0.0.1', 8080)
}

let analyticsInstance: Analytics | null = null
if (typeof window !== 'undefined' && !useEmulators) {
  isAnalyticsSupported()
    .then((supported) => {
      if (supported) {
        analyticsInstance = getAnalytics(app)
      }
    })
    .catch(() => {
      // Analytics unavailable in this environment
    })
}

export { analyticsInstance as analytics }

/**
 * Returns the verified base public application URL.
 * Prioritizes window.location.origin during browser runtime,
 * strictly filters out deprecated 'prelevate' or mock 'example.com',
 * and defaults to 'https://prbuilder.xyz'.
 */
export function getBaseAppUrl(): string {
  if (typeof window !== 'undefined' && window.location?.origin) {
    const origin = window.location.origin.replace(/\/$/, '')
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
  return 'https://prbuilder.xyz'
}

/**
 * Generates public storage URL for avatars or project images.
 * Accepts either a full https URL or a Firebase Storage download/path reference.
 */
export function getPublicStorageUrl(
  _bucket: 'avatars' | 'project-images',
  path: string | null,
): string | null {
  if (!path) return null
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:')) {
    return path
  }
  const encodedPath = encodeURIComponent(path)
  return `https://firebasestorage.googleapis.com/v0/b/${firebaseConfig.storageBucket}/o/${encodedPath}?alt=media`
}
