import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence, useScroll } from 'motion/react'
import { Menu, X, ArrowRight, Shield, FileText, Globe, LayoutTemplate, Sparkles } from 'lucide-react'
import { PRLogo } from '../brand/PRLogo.tsx'
import { Button } from '../ui/Button.tsx'
import { Container } from '../ui/Container.tsx'
import { cn } from '../../lib/utils.ts'
import { useApp } from '../../app/providers/AppContext.ts'
import { useAuth } from '../../app/providers/AuthContext.tsx'

import { useHomeSection } from '../../hooks/useHomeSection.ts'

const LINKS = [
  { id: 'features', label: 'Features', icon: Sparkles, tint: 'bg-[#EFF6FF] text-[#2563EB]' },
  { id: 'templates', label: 'Templates', icon: LayoutTemplate, tint: 'bg-[#F3EEFF] text-[#7C3AED]' },
  { id: 'resume', label: 'Resume Builder', icon: FileText, tint: 'bg-[#E8ECF8] text-[#14214F]' },
  { id: 'portfolio', label: 'Portfolio Builder', icon: Globe, tint: 'bg-[#E6F6FE] text-[#0369A1]' },
] as const

type LinkId = (typeof LINKS)[number]['id']

export interface NavbarProps {
  onOpenAuth?: (mode?: 'signin' | 'signup') => void
  onOpenBuilder?: () => void
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenAuth: _onOpenAuth,
  onOpenBuilder: _onOpenBuilder,
}) => {
  const { currentRoute, setCurrentRoute, setIsAuthOpen, setAuthMode, setTargetRouteAfterAuth } = useApp()
  const { user, isAdmin } = useAuth()
  const goToSection = useHomeSection()
  const { scrollYProgress } = useScroll()
  const [isScrolled, setIsScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [sectionInView, setSectionInView] = useState<LinkId | null>(null)
  const [hovered, setHovered] = useState<LinkId | null>(null)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 15)
      const middle = window.innerHeight / 2
      const current = LINKS.find(({ id }) => {
        const box = document.getElementById(id)?.getBoundingClientRect()
        return box && box.top <= middle && box.bottom > middle
      })
      setSectionInView(current?.id ?? null)
    }

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Prevent background scrolling when mobile menu is active
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [mobileMenuOpen])

  // Close mobile menu on resize to desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileMenuOpen(false)
      }
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const handleBuilderClick = (target: 'resume' | 'portfolio') => {
    setMobileMenuOpen(false)
    if (isAdmin) {
      setCurrentRoute('admin')
      return
    }
    if (!user) {
      setTargetRouteAfterAuth(target)
      setAuthMode('signin')
      setIsAuthOpen(true)
      return
    }
    setCurrentRoute(target)
  }

  const handleLinkClick = (id: LinkId) => {
    if (id === 'resume' || id === 'portfolio') {
      handleBuilderClick(id)
      return
    }
    setMobileMenuOpen(false)
    goToSection(id)
  }

  const handleGetStarted = () => {
    setMobileMenuOpen(false)
    if (isAdmin) {
      setCurrentRoute('admin')
      return
    }
    if (!user) {
      setTargetRouteAfterAuth('dashboard')
      setAuthMode('signin')
      setIsAuthOpen(true)
      return
    }
    setCurrentRoute('dashboard')
  }

  // The highlight sits on the section being read and slides to whichever link is pointed at
  const activeLink = currentRoute === 'home' ? sectionInView : null
  const highlighted = hovered ?? activeLink

  return (
    <header className="fixed top-0 inset-x-0 z-40 pt-3 sm:pt-4 pointer-events-none">
      <Container size="xl">
        <div
          className={cn(
            'relative pointer-events-auto rounded-2xl bg-white border transition-[border-color,box-shadow] duration-300',
            isScrolled
              ? 'border-[#CBD9F2] shadow-[0_12px_32px_-12px_rgba(20,33,79,0.35)]'
              : 'border-white shadow-[0_8px_24px_-14px_rgba(20,33,79,0.3)]',
          )}
        >
          <div className="flex items-center justify-between gap-3 h-14 sm:h-16 pl-3 pr-2.5 sm:pl-4 sm:pr-3">
            {/* PR Builder Brand Logo */}
            <button
              onClick={() => {
                setCurrentRoute('home')
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
              className="flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded-lg cursor-pointer"
              aria-label="PR Builder Home"
              data-menu-logo
            >
              <PRLogo size={40} tile animated animatedWordmark />
            </button>

            {/* Desktop Navigation Links */}
            <nav
              className="hidden lg:flex items-center"
              aria-label="Main Navigation"
              onMouseLeave={() => setHovered(null)}
            >
              {LINKS.map(({ id, label, icon: Icon, tint }) => (
                <button
                  key={id}
                  onClick={() => handleLinkClick(id)}
                  onMouseEnter={() => setHovered(id)}
                  aria-current={activeLink === id ? 'location' : undefined}
                  className={cn(
                    'group relative flex items-center gap-2 px-3 py-2 text-sm font-semibold whitespace-nowrap rounded-xl cursor-pointer transition-colors duration-200',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]',
                    highlighted === id ? 'text-[#14214F]' : 'text-[#475569]',
                  )}
                >
                  {highlighted === id && (
                    <motion.span
                      layoutId="menu-highlight"
                      layoutDependency={highlighted}
                      transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                      className="absolute inset-0 rounded-xl bg-[#EAF1FF]"
                    />
                  )}
                  <span
                    aria-hidden="true"
                    className={cn(
                      'relative flex items-center justify-center w-[22px] h-7 rounded-[5px] transition-transform duration-300 group-hover:-rotate-12 group-hover:-translate-y-0.5',
                      tint,
                    )}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </span>
                  <span className="relative">{label}</span>
                </button>
              ))}
            </nav>

            {/* Action CTAs */}
            <div className="hidden lg:flex items-center">
              {isAdmin ? (
                <Button
                  variant="primary"
                  onClick={() => setCurrentRoute('admin')}
                  leftIcon={<Shield className="w-4 h-4" />}
                  className="font-semibold whitespace-nowrap"
                >
                  Admin Console
                </Button>
              ) : (
                <Button
                  variant="primary"
                  onClick={handleGetStarted}
                  rightIcon={<ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />}
                  className="group font-semibold whitespace-nowrap"
                >
                  Workspace
                </Button>
              )}
            </div>

            {/* Mobile Menu Toggle Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden flex items-center justify-center w-11 h-11 rounded-xl bg-[#EAF1FF] text-[#14214F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] cursor-pointer"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

          {/* Page scroll progress */}
          <div aria-hidden="true" className="absolute bottom-0 inset-x-4 h-0.5 overflow-hidden rounded-full">
            <motion.div style={{ scaleX: scrollYProgress }} className="h-full bg-[#2563EB] origin-left" />
          </div>

          {/* Mobile Drawer */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="lg:hidden overflow-hidden"
              >
                <nav aria-label="Mobile Navigation" className="flex flex-col gap-1 p-3 border-t border-[#E2E8F0]">
                  {LINKS.map(({ id, label, icon: Icon, tint }) => (
                    <button
                      key={id}
                      onClick={() => handleLinkClick(id)}
                      className={cn(
                        'flex items-center gap-3 px-2.5 py-2.5 text-[15px] font-semibold text-[#14214F] text-left rounded-xl cursor-pointer active:bg-[#EAF1FF]',
                        activeLink === id && 'bg-[#EAF1FF]',
                      )}
                    >
                      <span aria-hidden="true" className={cn('flex items-center justify-center w-7 h-9 rounded-md', tint)}>
                        <Icon className="w-4 h-4" />
                      </span>
                      {label}
                    </button>
                  ))}
                  <Button
                    variant="primary"
                    fullWidth
                    onClick={handleGetStarted}
                    leftIcon={isAdmin ? <Shield className="w-4 h-4" /> : undefined}
                    rightIcon={isAdmin ? undefined : <ArrowRight className="w-4 h-4" />}
                    className="mt-2 py-3 font-semibold"
                  >
                    {isAdmin ? 'Admin Console' : 'Open Workspace'}
                  </Button>
                </nav>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </Container>
    </header>
  )
}

export default Navbar
