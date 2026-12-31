import React, { useState, useEffect, useCallback } from 'react'
import { AppContext } from './AppContext.ts'
import { AuthProvider } from './AuthContext.tsx'
import { getSubdomainFromHostname, isCustomDomainHost } from '../../lib/domainUtils.ts'
import { authService } from '../../services/authService.ts'

export const PUBLIC_SEO_ROUTES = [
  'ats-resume-builder',
  'ai-resume-builder',
  'developer-portfolio',
  'custom-domain',
  'for-students',
  'for-developers',
  'pricing',
  'about',
  'contact',
  'blog',
  'india',
  'global',
] as const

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
  'not-found',
  ...PUBLIC_SEO_ROUTES,
] as const

export type ValidRoute = (typeof VALID_ROUTES)[number]

export function sanitizeRoute(route: string | null | undefined): string {
  if (!route || typeof route !== 'string') return 'home'
  const trimmed = route.trim().replace(/^\/+/, '')
  if (
    trimmed.includes('://') ||
    trimmed.startsWith('//') ||
    trimmed.startsWith('\\\\') ||
    trimmed.startsWith('javascript:') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('vbscript:') ||
    trimmed.includes('\\')
  ) {
    return 'home'
  }
  if (trimmed.startsWith('blog/') && /^blog\/[a-z0-9-]+$/i.test(trimmed)) {
    return trimmed
  }
  if (trimmed.includes('/')) {
    return 'not-found'
  }
  return VALID_ROUTES.includes(trimmed as ValidRoute) ? trimmed : 'home'
}

/** Pages with an address of their own, so that search engines can list them. */
function isPathRoute(route: string): boolean {
  return route.startsWith('blog/') || PUBLIC_SEO_ROUTES.includes(route as (typeof PUBLIC_SEO_ROUTES)[number])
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
  const path = pathname.replace(/^\/+|\/+$/g, '')
  if (path.startsWith('blog/')) return sanitizeRoute(path)
  if (path && path !== 'index.html') {
    // Only sign-in and admin have addresses below them, such as /auth/callback
    const page = path.replace(/^(auth|admin)\/.*$/, '$1')
    return VALID_ROUTES.includes(page as ValidRoute) ? page : 'not-found'
  }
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
    if (safeRoute !== 'public-portfolio' && safeRoute !== 'not-found') {
      // Pages people find in search live at "/name", all others at "/?route=name".
      // Leaving an old path such as /dashboard in the address would open the wrong
      // page after a reload.
      const isSamePage = resolveRoute() === safeRoute
      const params = new URLSearchParams(window.location.search)
      ONE_TIME_PARAMS.forEach((name) => params.delete(name))
      if (safeRoute === 'home' || isPathRoute(safeRoute)) params.delete('route')
      else params.set('route', safeRoute)
      const query = params.toString()
      const path = isPathRoute(safeRoute) ? `/${safeRoute}` : '/'
      window.history[isSamePage ? 'replaceState' : 'pushState'](
        { route: safeRoute },
        '',
        query ? `${path}?${query}` : path,
      )
      if (isPathRoute(safeRoute)) window.scrollTo(0, 0)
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
