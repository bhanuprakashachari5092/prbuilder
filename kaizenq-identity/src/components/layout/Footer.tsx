import React from 'react'
import { PRLogo } from '../brand/PRLogo.tsx'
import { Container } from '../ui/Container.tsx'
import { PaperWords, type PaperLine } from '../ui/PaperWords.tsx'
import { useApp } from '../../app/providers/AppContext.ts'
import { useHomeSection } from '../../hooks/useHomeSection.ts'
import { SITE_CONFIG } from '../../lib/constants.ts'

const POWERED_BY: PaperLine = { text: 'Powered by', scale: 0.5 }
const PAPER_PHRASES: PaperLine[][] = [
  [{ text: 'PR Builder' }],
  [POWERED_BY, { text: SITE_CONFIG.parentCompany }],
]
const PAPER_PHRASES_NARROW: PaperLine[][] = [
  [{ text: 'PR Builder' }],
  [POWERED_BY, ...SITE_CONFIG.parentCompany.split(' ').map((text) => ({ text }))],
]

/** A real link, so search engines can follow it, that opens the page without a reload. */
const PageLink: React.FC<{ route: string; children: React.ReactNode }> = ({ route, children }) => {
  const { setCurrentRoute } = useApp()
  return (
    <a
      href={`/${route}`}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return
        e.preventDefault()
        setCurrentRoute(route)
      }}
      className="hover:text-[#111827] transition-colors"
    >
      {children}
    </a>
  )
}

export const Footer: React.FC = () => {
  const { setCurrentRoute } = useApp()
  const goToSection = useHomeSection()

  const handleBuilderClick = (target: 'resume' | 'portfolio') => {
    setCurrentRoute(target)
  }

  return (
    <footer className="relative z-10 border-t border-[#E2E8F0] bg-white text-[#64748B] pt-16">
      <Container size="xl">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 lg:gap-12 mb-12">
          {/* Brand Column */}
          <div className="col-span-2">
            <PRLogo size="lg" tagline="Professional Identity & Portfolio Studio" />
            <p className="mt-4 text-xs sm:text-sm text-[#64748B] max-w-sm leading-relaxed">
              PR Builder helps students and professionals create ATS-friendly resumes and personal portfolio websites that show their skills and work.
            </p>

            <div className="mt-6 flex items-center gap-3">
              <a
                href={SITE_CONFIG.links.github}
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center text-[#64748B] hover:text-[#111827] hover:border-[#2563EB]/40 transition-all"
                aria-label="GitHub Repository"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Product Links */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#111827] mb-4">
              Platform
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              <li>
                <button
                  onClick={() => handleBuilderClick('resume')}
                  className="hover:text-[#111827] transition-colors cursor-pointer text-left text-[#64748B]"
                >
                  Resume Builder
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleBuilderClick('portfolio')}
                  className="hover:text-[#111827] transition-colors cursor-pointer text-left text-[#64748B]"
                >
                  Portfolio Builder
                </button>
              </li>
              <li>
                <button
                  onClick={() => goToSection('features')}
                  className="hover:text-[#111827] transition-colors cursor-pointer text-left text-[#64748B]"
                >
                  Core Features
                </button>
              </li>
              <li>
                <button
                  onClick={() => goToSection('how-it-works')}
                  className="hover:text-[#111827] transition-colors cursor-pointer text-left text-[#64748B]"
                >
                  How It Works
                </button>
              </li>
              <li>
                <a href="/portfolio-view.html" className="hover:text-[#111827] transition-colors">
                  Sample portfolio
                </a>
              </li>
              <li>
                <a href="/resume-view.html" className="hover:text-[#111827] transition-colors">
                  Sample resume
                </a>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#111827] mb-4">
              Solutions &amp; Guides
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm text-[#64748B]">
              <li>
                <PageLink route="ats-resume-builder">ATS Resume Builder</PageLink>
              </li>
              <li>
                <PageLink route="ai-resume-builder">AI Resume Builder</PageLink>
              </li>
              <li>
                <PageLink route="developer-portfolio">Developer Portfolio</PageLink>
              </li>
              <li>
                <PageLink route="custom-domain">Custom Domains</PageLink>
              </li>
              <li>
                <PageLink route="for-students">For Students</PageLink>
              </li>
              <li>
                <PageLink route="for-developers">For Developers</PageLink>
              </li>
              <li>
                <PageLink route="india">Careers in India</PageLink>
              </li>
              <li>
                <PageLink route="global">Global Careers</PageLink>
              </li>
              <li>
                <PageLink route="blog">Career Blog</PageLink>
              </li>
            </ul>
          </div>

          {/* Legal & Compliance */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#111827] mb-4">
              Company &amp; Legal
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm text-[#64748B]">
              <li>
                <PageLink route="pricing">Pricing</PageLink>
              </li>
              <li>
                <PageLink route="about">About Shaivika Groups</PageLink>
              </li>
              <li>
                <PageLink route="contact">Contact Support</PageLink>
              </li>
              <li>
                <a href="/privacy" className="hover:text-[#111827] transition-colors text-[#64748B]">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="/terms" className="hover:text-[#111827] transition-colors text-[#64748B]">
                  Terms of Service
                </a>
              </li>
              <li>
                <a href="/PR_BUILDER_PROJECT_DOCUMENTATION.pdf" className="hover:text-[#111827] transition-colors">
                  Documentation (PDF)
                </a>
              </li>
              <li>
                <a href="mailto:support@prbuilder.xyz" className="hover:text-[#111827] transition-colors break-all">
                  support@prbuilder.xyz
                </a>
              </li>
            </ul>
          </div>
        </div>
      </Container>

      {/* Names made of small papers. The same text is in the line below for screen readers. */}
      <div className="bg-[#14214F] text-[#B9C9F2]">
        <Container size="xl">
          <PaperWords
            phrases={PAPER_PHRASES}
            narrowPhrases={PAPER_PHRASES_NARROW}
            className="h-56 sm:h-64 lg:h-80"
          />
          <div className="pb-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-center">
            <p>© {new Date().getFullYear()} PR Builder. All rights reserved.</p>
            <p>
              Powered by{' '}
              <a
                href={SITE_CONFIG.parentCompanyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-white underline-offset-4 hover:underline"
              >
                {SITE_CONFIG.parentCompany}
              </a>
            </p>
          </div>
        </Container>
      </div>
    </footer>
  )
}

export default Footer
