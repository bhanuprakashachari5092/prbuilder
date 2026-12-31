import React, { useRef } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import { ArrowRight } from 'lucide-react'
import { Container } from '../ui/Container.tsx'
import { Button } from '../ui/Button.tsx'
import { Reveal3D } from '../ui/Reveal3D.tsx'
import { useReducedMotion } from '../../hooks/useReducedMotion.ts'
import resumeMockupPng from '../../assets/images/resume-mockup.png'
import portfolioMockupPng from '../../assets/images/portfolio-mockup.png'

export interface CTASectionProps {
  onGetStarted?: () => void
}

export const CTASection: React.FC<CTASectionProps> = ({ onGetStarted }) => {
  const ref = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const turn = (from: number, to: number) => (reduced ? [(from + to) / 2, (from + to) / 2] : [from, to])
  const leftTurn = useTransform(scrollYProgress, [0, 1], turn(75, 5))
  const rightTurn = useTransform(scrollYProgress, [0, 1], turn(-75, -5))
  const rise = useTransform(scrollYProgress, [0, 1], turn(90, -90))

  return (
    <section ref={ref} className="relative overflow-hidden bg-[#2563EB] text-white py-24 sm:py-32">
      <motion.img
        src={portfolioMockupPng}
        alt=""
        style={{ rotateY: leftTurn, y: rise, rotateZ: -6, transformPerspective: 1100 }}
        className="hidden lg:block absolute top-20 -left-64 xl:-left-28 w-[440px] rounded-xl shadow-2xl"
      />
      <motion.img
        src={resumeMockupPng}
        alt=""
        style={{ rotateY: rightTurn, y: rise, rotateZ: 6, transformPerspective: 1100 }}
        className="hidden lg:block absolute top-8 -right-24 xl:-right-10 w-[300px] rounded-lg shadow-2xl"
      />
      <Container size="sm" className="relative">
        <Reveal3D className="text-center max-w-xl mx-auto">
          <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.05]">
            Make your next opportunity count.
          </h2>
          <p className="mt-5 text-base sm:text-lg text-[#DCE9FF] leading-relaxed">
            Build an ATS-friendly resume, publish a live portfolio and share it with one link. No credit card needed to start.
          </p>
          <Button
            variant="secondary"
            size="lg"
            onClick={onGetStarted}
            rightIcon={<ArrowRight className="w-4 h-4" />}
            className="mt-8 px-8 text-[#1D4ED8]"
          >
            Start Building
          </Button>
        </Reveal3D>
      </Container>
    </section>
  )
}

export default CTASection
