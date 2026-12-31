import React, { Suspense, useEffect } from 'react'
import { Home } from '../pages/Home.tsx'
import { useApp } from './providers/AppContext.ts'
import { useAuth } from './providers/AuthContext.tsx'
import { PageContainer } from '../components/layout/PageContainer.tsx'
import { AuthRequiredGate } from '../components/auth/AuthRequiredGate.tsx'
import { AdminAccessDenied } from '../pages/Admin/components/AdminAccessDenied.tsx'
import { AuthPage } from '../pages/Auth/index.tsx'
import { FlyingPapers } from '../components/brand/FlyingPapers.tsx'
import { lazyPage } from '../lib/lazyPage.ts'
import { applySeoMetadata, PRIVATE_ROUTE_SEO } from '../lib/seo.ts'
import { MARKETING_PAGES, type MarketingRouteKey } from '../pages/Marketing/landingPagesData.ts'

// Downloaded only when opened, which keeps the landing page light.
const Dashboard = lazyPage(() => import('../pages/Dashboard/index.tsx').then((m) => m.Dashboard))
const Builder = lazyPage(() => import('../pages/Builder/index.tsx').then((m) => m.Builder))
const Resume = lazyPage(() => import('../pages/Resume/index.tsx').then((m) => m.Resume))
const PortfolioPage = lazyPage(() => import('../pages/Portfolio/index.tsx').then((m) => m.PortfolioPage))
const LocalPortfolioPreviewPage = lazyPage(() =>
  import('../pages/Portfolio/components/preview/LocalPortfolioPreviewPage.tsx').then((m) => m.LocalPortfolioPreviewPage),
)
const PublicPortfolioPage = lazyPage(() =>
  import('../pages/Portfolio/components/public/PublicPortfolioPage.tsx').then((m) => m.PublicPortfolioPage),
)
const AdminDashboard = lazyPage(() => import('../pages/Admin/index.tsx').then((m) => m.AdminDashboard))

const SeoLandingPage = lazyPage(() =>
  import('../pages/Marketing/SeoLandingPage.tsx').then((m) => m.SeoLandingPage),
)
const BlogIndexPage = lazyPage(() => import('../pages/Blog/index.tsx').then((m) => m.BlogIndexPage))
const BlogPostPage = lazyPage(() => import('../pages/Blog/BlogPostPage.tsx').then((m) => m.BlogPostPage))
const NotFoundPage = lazyPage(() => import('../pages/NotFound/index.tsx').then((m) => m.NotFoundPage))

const PageLoading: React.FC<{ label: string }> = ({ label }) => (
  <div className="min-h-screen flex items-center justify-center bg-[#DCE9FF] overflow-hidden" role="status">
    <div className="flex flex-col items-center gap-6">
      <FlyingPapers />
      <p className="text-base text-[#475569] font-medium">{label}</p>
    </div>
  </div>
)

export type RouteKey =
  | 'home'
  | 'auth'
  | 'dashboard'
  | 'builder'
  | 'resume'
  | 'portfolio'
  | 'publish'
  | 'portfolio-preview'
  | 'public-portfolio'
  | 'settings'
  | 'admin'

interface ProtectedRouteProps {
  children: React.ReactNode
  targetRoute?: RouteKey
  targetRouteName?: string
  requireAuth?: boolean
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  targetRoute = 'dashboard',
  targetRouteName = 'Workspace',
  requireAuth = true,
}) => {
  const { user, isAdmin, isLoading } = useAuth()
  const { setCurrentRoute, setTargetRouteAfterAuth, setIsAuthOpen, setAuthMode } = useApp()

  useEffect(() => {
    if (!isLoading && user && isAdmin) {
      setCurrentRoute('admin')
    }
  }, [isLoading, user, isAdmin, setCurrentRoute])

  if (isAdmin) {
    return (
      <PageLoading label="Routing to Platform Admin Console..." />
    )
  }

  // When route strictly requires authentication and session is still initializing:
  if (requireAuth && isLoading) {
    return (
      <PageLoading label="Checking your session..." />
    )
  }

  // When route strictly requires authentication and user is unauthenticated:
  if (requireAuth && !user) {
    return (
      <AuthRequiredGate
        targetRouteName={targetRouteName}
        onOpenSignup={() => {
          setTargetRouteAfterAuth(targetRoute)
          setAuthMode('signup')
          setIsAuthOpen(true)
        }}
        onOpenSignin={() => {
          setTargetRouteAfterAuth(targetRoute)
          setAuthMode('signin')
          setIsAuthOpen(true)
        }}
        onGoHome={() => setCurrentRoute('home')}
      />
    )
  }

  return <>{children}</>
}

interface AdminProtectedRouteProps {
  children: React.ReactNode
}

const AdminProtectedRoute: React.FC<AdminProtectedRouteProps> = ({ children }) => {
  const { user, isAdmin, isLoading } = useAuth()
  const { setIsAuthOpen, setAuthMode, setTargetRouteAfterAuth, setCurrentRoute } = useApp()

  useEffect(() => {
    if (!isLoading && !user) {
      setTargetRouteAfterAuth('admin')
      setAuthMode('signin')
      setIsAuthOpen(true)
    }
  }, [isLoading, user, setTargetRouteAfterAuth, setAuthMode, setIsAuthOpen])

  if (isLoading) {
    return (
      <PageLoading label="Checking administrator access..." />
    )
  }

  if (isAdmin) {
    return <>{children}</>
  }

  if (!user) {
    return (
      <AuthRequiredGate
        targetRouteName="Platform Administration Console"
        onOpenSignup={() => {
          setTargetRouteAfterAuth('admin')
          setAuthMode('signup')
          setIsAuthOpen(true)
        }}
        onOpenSignin={() => {
          setTargetRouteAfterAuth('admin')
          setAuthMode('signin')
          setIsAuthOpen(true)
        }}
        onGoHome={() => setCurrentRoute('home')}
      />
    )
  }

  return (
    <AdminAccessDenied
      onGoBack={() => setCurrentRoute('dashboard')}
      onSignInAgain={() => {
        setTargetRouteAfterAuth('admin')
        setAuthMode('signin')
        setIsAuthOpen(true)
      }}
    />
  )
}

const CurrentPage: React.FC = () => {
  const {
    currentRoute,
    setCurrentRoute,
    currentSlug,
    setIsAuthOpen,
    setAuthMode,
    setTargetRouteAfterAuth,
  } = useApp()
  const { user } = useAuth()

  useEffect(() => {
    const privateSeo = PRIVATE_ROUTE_SEO[currentRoute]
    if (privateSeo) {
      applySeoMetadata(privateSeo)
    }
  }, [currentRoute])

  const handleOpenAuth = (mode: 'signin' | 'signup' = 'signup') => {
    setAuthMode(mode)
    setIsAuthOpen(true)
  }

  const handleOpenBuilder = (target: RouteKey = 'portfolio') => {
    if (!user) {
      setTargetRouteAfterAuth(target)
      setAuthMode('signup')
      setIsAuthOpen(true)
      return
    }
    setCurrentRoute(target)
  }

  const publicPageProps = {
    onOpenAuth: handleOpenAuth,
    onOpenBuilder: () => handleOpenBuilder('portfolio'),
  }

  if (currentRoute in MARKETING_PAGES) {
    return <SeoLandingPage pageKey={currentRoute as MarketingRouteKey} {...publicPageProps} />
  }
  if (currentRoute.startsWith('blog/')) {
    return <BlogPostPage slug={currentRoute.slice('blog/'.length)} {...publicPageProps} />
  }

  switch (currentRoute) {
    case 'blog':
      return <BlogIndexPage {...publicPageProps} />
    case 'not-found':
      return <NotFoundPage {...publicPageProps} />
    case 'auth':
      return (
        <AuthPage
          onSuccess={(targetRoute) => setCurrentRoute(targetRoute || 'dashboard')}
          onBackHome={() => setCurrentRoute('home')}
        />
      )
    case 'dashboard':
      return (
        <ProtectedRoute requireAuth={true} targetRoute="dashboard" targetRouteName="Student Workspace Dashboard">
          <Dashboard onNavigate={(route) => setCurrentRoute(route as RouteKey)} />
        </ProtectedRoute>
      )
    case 'publish':
      return (
        <ProtectedRoute requireAuth={true} targetRoute="publish" targetRouteName="Publish & Domain Studio">
          <Dashboard
            initialTab="publish"
            onNavigate={(route) => setCurrentRoute(route as RouteKey)}
          />
        </ProtectedRoute>
      )
    case 'builder':
      return (
        <ProtectedRoute requireAuth={true} targetRoute="builder" targetRouteName="Portfolio Studio">
          <PageContainer
            onOpenAuth={handleOpenAuth}
            onOpenBuilder={() => handleOpenBuilder('portfolio')}
          >
            <Builder onBack={() => setCurrentRoute('home')} />
          </PageContainer>
        </ProtectedRoute>
      )
    case 'resume':
      return (
        <ProtectedRoute requireAuth={true} targetRoute="resume" targetRouteName="ATS Resume Builder">
          <Resume onBack={() => setCurrentRoute('dashboard')} />
        </ProtectedRoute>
      )
    case 'portfolio':
      return (
        <ProtectedRoute requireAuth={true} targetRoute="portfolio" targetRouteName="Portfolio Studio">
          <PortfolioPage
            onBack={() => setCurrentRoute('dashboard')}
            onViewPublic={() => setCurrentRoute('portfolio-preview')}
          />
        </ProtectedRoute>
      )
    case 'portfolio-preview':
      return (
        <ProtectedRoute requireAuth={true} targetRoute="portfolio-preview" targetRouteName="Portfolio Studio">
          <LocalPortfolioPreviewPage
            onBackToEditor={() => setCurrentRoute('portfolio')}
            onBackToDashboard={() => setCurrentRoute('dashboard')}
          />
        </ProtectedRoute>
      )
    case 'public-portfolio':
      return (
        <PublicPortfolioPage
          slug={currentSlug}
          onBackToBuilder={() => handleOpenBuilder('portfolio')}
          onBackToDashboard={() => handleOpenBuilder('dashboard')}
          onNavigateHome={() => setCurrentRoute('home')}
        />
      )
    case 'settings':
      return (
        <ProtectedRoute requireAuth={true} targetRoute="settings" targetRouteName="Account Settings">
          <Dashboard
            initialTab="settings"
            onNavigate={(route) => setCurrentRoute(route as RouteKey)}
          />
        </ProtectedRoute>
      )
    case 'admin':
      return (
        <AdminProtectedRoute>
          <AdminDashboard onExitToHome={() => setCurrentRoute('home')} />
        </AdminProtectedRoute>
      )
    case 'home':
    default:
      return (
        <Home
          onOpenAuth={handleOpenAuth}
          onOpenBuilder={() => handleOpenBuilder('portfolio')}
        />
      )
  }
}

export const AppRoutes: React.FC = () => (
  <Suspense fallback={<PageLoading label="Loading..." />}>
    <CurrentPage />
  </Suspense>
)
