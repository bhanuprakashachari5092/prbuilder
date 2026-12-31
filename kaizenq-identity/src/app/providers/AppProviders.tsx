import React, { useState, useEffect, useCallback } from 'react'
import { AppContext } from './AppContext.ts'
import { AuthProvider } from './AuthContext.tsx'
import { getSubdomainFromHostname, isCustomDomainHost } from '../../lib/domainUtils.ts'
import { authService } from '../../services/authService.ts'

export const VALID_ROUTES = [
  'home',
  'auth',
  'dashboard',
  'builder',
  'resume',
  'portfolio',
  'publish',
  'portfolio-preview',
  'public-portfolio',
  'settings',
  'admin',
] as const

export type ValidRoute = (typeof VALID_ROUTES)[number]

export function sanitizeRoute(route: string | null | undefined): string {
  if (!route || typeof route !== 'string') return 'home'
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
    return 'home'
  }
  return VALID_ROUTES.includes(trimmed as ValidRoute) ? trimmed : 'home'
}

/** Works out which page the current address stands for. */
function resolveRoute(): string {
  if (typeof window === 'undefined') return 'home'
  const { hostname, pathname, search } = window.location

  // Portfolios on a platform subdomain, a connected custom domain, or /p/:slug
  if (getSubdomainFromHostname(hostname) || isCustomDomainHost(hostname) || pathname.startsWith('/p/')) {
    return 'public-portfolio'
  }

  // Links from account emails, whichever path they open
  const authUrl = authService.parseAuthUrl()
  if (authUrl.isOAuthCallback || authUrl.isRecovery || authUrl.isSignupConfirmation) return 'auth'

  const params = new URLSearchParams(search)
  const path = pathname.replace(/^\/+/, '').split('/')[0]
  if (VALID_ROUTES.includes(path as ValidRoute)) return path
  // Return address used by Cashfree after a payment
  if (params.has('order_id')) return 'dashboard'
  return sanitizeRoute(params.get('route'))
}

// Only meaningful to the page that was opened with them
const ONE_TIME_PARAMS = ['mode', 'oobCode', 'apiKey', 'lang', 'continueUrl', 'type', 'redirect', 'slug', 'tab']

export const AppProviders: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentRoute, setCurrentRouteState] = useState<string>(resolveRoute)

  const [currentSlug, setCurrentSlug] = useState<string | undefined>(() => {
    if (typeof window !== 'undefined') {
      // 1. Subdomain slug
      const hostnameSubdomain = getSubdomainFromHostname(window.location.hostname)
      if (hostnameSubdomain) {
        return hostnameSubdomain
      }

      // 2. Path-based slug
      const pathname = window.location.pathname
      if (pathname.startsWith('/p/')) {
        return pathname.replace(/^\/p\//, '').replace(/\/$/, '')
      }

      // 3. Query param slug
      const params = new URLSearchParams(window.location.search)
      return params.get('slug') || undefined
    }
    return undefined
  })

  const [isAuthOpen, setIsAuthOpen] = useState(false)
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signup')
  const [targetRouteAfterAuth, setTargetRouteAfterAuthState] = useState<string | null>(null)

  const setTargetRouteAfterAuth = useCallback((route: string | null) => {
    if (!route) {
      setTargetRouteAfterAuthState(null)
      return
    }
    const safe = sanitizeRoute(route)
    setTargetRouteAfterAuthState(safe === 'home' ? null : safe)
  }, [])

  const setCurrentRoute = useCallback((newRoute: string) => {
    const safeRoute = sanitizeRoute(newRoute)
    if (safeRoute !== 'public-portfolio') {
      // Pages live at "/?route=name". Leaving an old path such as /dashboard in the
      // address would open the wrong page after a reload.
      const isSamePage = resolveRoute() === safeRoute
      const params = new URLSearchParams(window.location.search)
      ONE_TIME_PARAMS.forEach((name) => params.delete(name))
      if (safeRoute === 'home') params.delete('route')
      else params.set('route', safeRoute)
      const query = params.toString()
      window.history[isSamePage ? 'replaceState' : 'pushState']({ route: safeRoute }, '', query ? `/?${query}` : '/')
    }
    setCurrentRouteState(safeRoute)
  }, [])

  // Follow the browser's back and forward buttons
  useEffect(() => {
    const handlePopState = () => {
      const { hostname, pathname } = window.location
      const slug =
        getSubdomainFromHostname(hostname) ||
        (pathname.startsWith('/p/') ? pathname.replace(/^\/p\//, '').replace(/\/$/, '') : null)
      if (slug) setCurrentSlug(slug)
      setCurrentRouteState(resolveRoute())
    }

    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  return (
    <AppContext.Provider
      value={{
        currentRoute,
        setCurrentRoute,
        currentSlug,
        setCurrentSlug,
        isAuthOpen,
        setIsAuthOpen,
        authMode,
        setAuthMode,
        targetRouteAfterAuth,
        setTargetRouteAfterAuth,
      }}
    >
      <AuthProvider>
        {children}
      </AuthProvider>
    </AppContext.Provider>
  )
}
