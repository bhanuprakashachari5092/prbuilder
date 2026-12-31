import React, { Suspense, lazy, useCallback, useRef, useState } from 'react'
import { motion, useMotionValue, useScroll, useTransform } from 'motion/react'
import { ArrowRight, CheckCircle2, FileText, Globe } from 'lucide-react'
import { Container } from '../ui/Container.tsx'
import { Button } from '../ui/Button.tsx'
import { useOpenBuilder } from '../../hooks/useOpenBuilder.ts'
import { useMediaQuery } from '../../hooks/useMediaQuery.ts'
import { useReducedMotion } from '../../hooks/useReducedMotion.ts'
import { cn } from '../../lib/utils.ts'
import resumeMockupPng from '../../assets/images/resume-mockup.png'
import portfolioMockupPng from '../../assets/images/portfolio-mockup.png'

// three.js is only downloaded when the 3D scene is actually shown.
const HeroScene = lazy(() => import('../three/HeroScene.tsx'))

const HEADLINE = ['Your Skills.', 'Your Story.', 'Your Future.']
const PROOF_POINTS = ['ATS-friendly templates', 'Live preview as you type', 'Free subdomain and QR sharing']

/** Keeps the page usable if the 3D chunk fails to download. */
class SceneBoundary extends React.Component<{ onFail: () => void; children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onFail()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

/**
 * Hero: headline beside a live 3D scene of the resume and the portfolio.
 * On desktop the section pins while scrolling swings one page in front of the other.
 * With reduced motion or no WebGL, the same two pages show as still images.
 */
export const Hero: React.FC = () => {
  const openBuilder = useOpenBuilder()
  const heroRef = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const [sceneState, setSceneState] = useState<'loading' | 'ready' | 'failed'>('loading')
  const handleReady = useCallback(() => setSceneState('ready'), [])
  const handleFail = useCallback(() => setSceneState('failed'), [])

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end end'],
  })
  // Small screens show the scene first and unpinned, so it makes its full turn before it scrolls away.
  const { scrollY } = useScroll()
  const mobileProgress = useTransform(scrollY, [0, 350], [0, 1])
  const still = useMotionValue(0)

  const show3D = !reduced && sceneState !== 'failed'
  const pinned = isDesktop && show3D
  const progress = reduced ? still : isDesktop ? scrollYProgress : mobileProgress

  return (
    <section
      ref={heroRef}
      className={cn('relative', pinned && 'h-[190vh]')}
      aria-label="PR Builder Hero"
    >
      <div
        className={cn(
          'w-full overflow-hidden flex flex-col justify-center pt-24 pb-10 lg:min-h-screen',
          'bg-[radial-gradient(120%_60%_at_50%_24%,#A9C8FF_0%,#DCE9FF_48%,#F7F9FC_100%)]',
          'lg:bg-[radial-gradient(70%_90%_at_78%_45%,#A9C8FF_0%,#DCE9FF_48%,#F7F9FC_100%)]',
          pinned ? 'sticky top-0 h-screen' : 'relative',
        )}
      >
        <Container size="xl" className="relative w-full">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-12 items-center">
            <div className="relative z-20 pointer-events-none [&_button]:pointer-events-auto">
              <h1
                className="text-5xl sm:text-6xl xl:text-7xl font-extrabold tracking-tight text-[#111827] leading-[1.04] [perspective:900px]"
              >
                {HEADLINE.map((line, i) => (
                  <motion.span
                    key={line}
                    className={cn('block origin-bottom', i === 2 && 'text-[#2563EB]')}
                    initial={reduced ? false : { opacity: 0, rotateX: -80, y: 36 }}
                    animate={{ opacity: 1, rotateX: 0, y: 0 }}
                    transition={{ duration: 0.9, delay: 0.12 * i, ease: [0.16, 1, 0.3, 1] }}
                  >
                    {line}{' '}
                  </motion.span>
                ))}
              </h1>

              <motion.div
                initial={reduced ? false : { opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
              >
                <p className="mt-5 text-base sm:text-lg text-[#334155] leading-relaxed max-w-lg">
                  Create an ATS-friendly resume and a live personal portfolio that show your work, skills
                  and potential, all in one workspace.
                </p>

                <div className="mt-7 flex flex-col sm:flex-row gap-3">
                  <Button
                    variant="primary"
                    size="lg"
                    onClick={() => openBuilder('resume')}
                    leftIcon={<FileText className="w-4 h-4" />}
                    rightIcon={<ArrowRight className="w-4 h-4" />}
                    className="whitespace-nowrap shadow-lg shadow-blue-600/30"
                  >
                    Build My Resume
                  </Button>
                  <Button
                    variant="secondary"
                    size="lg"
                    onClick={() => openBuilder('portfolio')}
                    leftIcon={<Globe className="w-4 h-4 text-[#2563EB]" />}
                    className="whitespace-nowrap"
                  >
                    Create My Portfolio
                  </Button>
                </div>

                <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-sm text-[#475569]">
                  {PROOF_POINTS.map((point) => (
                    <li key={point} className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#2563EB] shrink-0" />
                      {point}
                    </li>
                  ))}
                </ul>
              </motion.div>
            </div>

            {/* Still version: shown until the 3D scene is ready, and whenever it cannot run */}
            <div className="relative order-first lg:order-none h-[260px] sm:h-[400px] lg:h-[520px]">
              <div
                className={cn(
                  'absolute inset-0 transition-opacity duration-500',
                  show3D && sceneState === 'ready' ? 'opacity-0 pointer-events-none' : 'opacity-100',
                )}
              >
                <img
                  src={portfolioMockupPng}
                  alt="PR Builder Modern Developer Portfolio Preview showing projects and contact links"
                  width={1564}
                  height={1168}
                  className="absolute left-0 top-[8%] w-[78%] h-auto rounded-xl shadow-2xl -rotate-3"
                />
                <img
                  src={resumeMockupPng}
                  alt="PR Builder ATS-Friendly Resume Preview showing Experience, Projects, Skills and Education sections"
                  width={1300}
                  height={1800}
                  className="absolute right-0 bottom-0 h-[84%] w-auto rounded-lg shadow-2xl rotate-3"
                />
              </div>
              {show3D && !isDesktop && (
                <div className="absolute inset-y-0 -inset-x-4">
                  <SceneBoundary onFail={handleFail}>
                    <Suspense fallback={null}>
                      <HeroScene
                        layout="center"
                        progress={progress}
                        resumeSrc={resumeMockupPng}
                        portfolioSrc={portfolioMockupPng}
                        onReady={handleReady}
                        onFail={handleFail}
                        onSelect={openBuilder}
                      />
                    </Suspense>
                  </SceneBoundary>
                </div>
              )}
            </div>
          </div>
        </Container>

        {show3D && isDesktop && (
          <div className="absolute inset-0 z-10">
            <SceneBoundary onFail={handleFail}>
              <Suspense fallback={null}>
                <HeroScene
                  layout="side"
                  progress={progress}
                  resumeSrc={resumeMockupPng}
                  portfolioSrc={portfolioMockupPng}
                  onReady={handleReady}
                  onFail={handleFail}
                  onSelect={openBuilder}
                />
              </Suspense>
            </SceneBoundary>
          </div>
        )}
      </div>
    </section>
  )
}

export default Hero
