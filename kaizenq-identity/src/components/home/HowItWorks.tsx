import React, { useEffect, useRef, useState } from 'react'
import { ArrowRight, Check, FileText, Link2 } from 'lucide-react'
import { useInView } from 'motion/react'
import { Container } from '../ui/Container.tsx'
import { Button } from '../ui/Button.tsx'
import { Reveal3D } from '../ui/Reveal3D.tsx'
import { useOpenBuilder } from '../../hooks/useOpenBuilder.ts'
import { useReducedMotion } from '../../hooks/useReducedMotion.ts'
import { cn } from '../../lib/utils.ts'
import resumeMockupPng from '../../assets/images/resume-mockup.png'
import portfolioMockupPng from '../../assets/images/portfolio-mockup.png'

const STEPS = [
  {
    title: 'Add your details',
    description: 'Fill in your education, experience, skills and projects. Your draft saves as you type.',
  },
  {
    title: 'Choose a design',
    description: 'Pick a resume template and a portfolio theme. Switch any time without retyping anything.',
  },
  {
    title: 'Download and share',
    description: 'Save your resume as a PDF and publish your portfolio at its own link.',
  },
]

const FIELDS = [
  ['Full name', 'Alex Rivera'],
  ['Role', 'Full-Stack Developer'],
  ['Featured project', 'CloudFlow Analytics'],
]

const DetailsFace = () => (
  <div className="h-full bg-white p-[7%] flex flex-col justify-center gap-[5%]">
    {FIELDS.map(([label, value]) => (
      <div key={label}>
        <p className="text-xs sm:text-sm text-[#64748B]">{label}</p>
        <p className="mt-1 rounded-lg border border-[#CBD5E1] px-3 py-2 sm:py-2.5 text-sm sm:text-base font-medium text-[#111827]">
          {value}
        </p>
      </div>
    ))}
    <p className="flex items-center gap-2 text-sm font-medium text-[#15803D]">
      <Check className="w-4 h-4" /> Draft saved
    </p>
  </div>
)

const DesignFace = () => (
  <div className="h-full bg-[#2563EB] flex items-end justify-center gap-[4%] px-[6%] pt-[8%] overflow-hidden">
    <img src={portfolioMockupPng} alt="" loading="lazy" decoding="async" className="w-[56%] mb-[14%] rounded-lg" />
    <img
      src={resumeMockupPng}
      alt=""
      loading="lazy"
      decoding="async"
      className="w-[38%] self-start rounded-md outline-4 outline-white shadow-2xl"
    />
  </div>
)

const ShareFace = () => (
  <div className="h-full bg-[#DCE9FF] p-[7%] flex flex-col justify-center gap-4">
    <div className="rounded-xl overflow-hidden bg-white shadow-md">
      <p className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#1D4ED8]">
        <Link2 className="w-4 h-4 shrink-0" /> alex-rivera.prbuilder.xyz
      </p>
      <img
        src={portfolioMockupPng}
        alt=""
        loading="lazy"
        decoding="async"
        className="w-full aspect-[2/1] object-cover object-top"
      />
    </div>
    <p className="self-start flex items-center gap-2 rounded-xl bg-white shadow-md px-4 py-2.5 text-sm font-medium text-[#111827]">
      <FileText className="w-4 h-4 text-[#DC2626]" /> Alex-Rivera-Resume.pdf
    </p>
  </div>
)

const FACES = [DetailsFace, DesignFace, ShareFace]
// Distance from the centre of a three-sided prism to each face, as a share of its width
const DEPTH = 'calc(100cqw * 0.2887)'

export const HowItWorks: React.FC = () => {
  const openBuilder = useOpenBuilder()
  const reduced = useReducedMotion()
  const stageRef = useRef<HTMLDivElement>(null)
  const inView = useInView(stageRef, { amount: 0.5 })
  const [step, setStep] = useState(0)
  const touched = useRef(false)

  // Turns through the three steps once when first seen, then stays put.
  useEffect(() => {
    if (!inView || reduced || touched.current || step === STEPS.length - 1) return
    const timer = setTimeout(() => setStep(step + 1), 2600)
    return () => clearTimeout(timer)
  }, [inView, reduced, step])

  const select = (index: number) => {
    touched.current = true
    setStep(index)
  }

  return (
    <section id="how-it-works" className="relative scroll-mt-16 bg-white py-20 sm:py-28 overflow-hidden">
      <Container size="lg">
        <div className="grid lg:grid-cols-[5fr_6fr] lg:grid-rows-[auto_1fr] gap-x-20 gap-y-8">
          <Reveal3D>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#111827]">
              Three steps to a finished resume
            </h2>
            <p className="mt-4 max-w-md text-base sm:text-lg leading-relaxed text-[#475569]">
              Add your details once, then use them for both your resume and your portfolio.
            </p>
          </Reveal3D>

          <div className="order-last lg:order-none lg:col-start-1">
            <ol className="space-y-1 -mx-4">
              {STEPS.map((item, i) => (
                <li key={item.title}>
                  <button
                    type="button"
                    aria-pressed={step === i}
                    onClick={() => select(i)}
                    className={cn(
                      'w-full flex gap-4 rounded-2xl px-4 py-4 text-left cursor-pointer transition-colors duration-300',
                      'focus-visible:outline-2 focus-visible:outline-[#2563EB]',
                      step === i ? 'bg-[#EFF6FF]' : 'hover:bg-[#F8FAFC]',
                    )}
                  >
                    <span
                      className={cn(
                        'shrink-0 w-9 h-9 rounded-full flex items-center justify-center text-base font-bold transition-colors duration-300',
                        step === i ? 'bg-[#2563EB] text-white' : 'bg-[#E2E8F0] text-[#475569]',
                      )}
                    >
                      {i + 1}
                    </span>
                    <span>
                      <span className="block text-lg font-bold leading-9 text-[#111827]">{item.title}</span>
                      <span className="block text-base leading-relaxed text-[#475569]">{item.description}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ol>

            <Button
              variant="primary"
              size="lg"
              className="mt-6"
              rightIcon={<ArrowRight className="w-4 h-4" />}
              onClick={() => openBuilder('resume')}
            >
              Start my resume
            </Button>
          </div>

          {/* A three-sided block: each step is one face, and choosing a step turns the block */}
          <div
            ref={stageRef}
            aria-hidden="true"
            className="@container lg:col-start-2 lg:row-start-1 lg:row-span-2 self-center w-full max-w-[560px] mx-auto [perspective:1400px]"
          >
            <div
              className="relative w-full aspect-[5/4] [transform-style:preserve-3d] transition-transform duration-900 ease-[cubic-bezier(0.65,0,0.2,1)]"
              style={{ transform: `translateZ(calc(-1 * ${DEPTH})) rotateY(${step * -120}deg)` }}
            >
              {FACES.map((Face, i) => (
                <div
                  key={i}
                  className="absolute inset-0 rounded-2xl overflow-hidden border border-[#CBD5E1] [backface-visibility:hidden]"
                  style={{ transform: `rotateY(${i * 120}deg) translateZ(${DEPTH})` }}
                >
                  <Face />
                </div>
              ))}
            </div>
            <div className="mx-auto mt-8 h-5 w-3/4 rounded-[50%] bg-[radial-gradient(closest-side,rgba(20,33,79,0.28),transparent)]" />
          </div>
        </div>
      </Container>
    </section>
  )
}

export default HowItWorks
