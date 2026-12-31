import React from 'react'
import { ArrowRight, Check } from 'lucide-react'
import { Container } from '../ui/Container.tsx'
import { Button } from '../ui/Button.tsx'
import { Reveal3D } from '../ui/Reveal3D.tsx'
import { PortfolioScreen, ResumeSheet } from './TemplateArt.tsx'
import { TEMPLATES_DATA, type TemplateKind } from '../../lib/constants.ts'
import { useOpenBuilder } from '../../hooks/useOpenBuilder.ts'
import { cn } from '../../lib/utils.ts'

const TURN = 'transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]'

const template = (id: string) => TEMPLATES_DATA.find((t) => t.id === id)!

/** Back to front. The last one stands in the middle. */
const SHEETS = [
  {
    item: template('classic-ats'),
    place: '[transform:translate(-50%,24px)_rotate(-9deg)] group-hover:[transform:translate(-57%,18px)_rotate(-12deg)]',
  },
  {
    item: template('technical'),
    place: '[transform:translate(50%,24px)_rotate(9deg)] group-hover:[transform:translate(57%,18px)_rotate(12deg)]',
  },
  {
    item: template('modern-professional'),
    place: '[transform:rotateX(10deg)] group-hover:[transform:translateY(-12px)_scale(1.03)]',
  },
]

const SCREENS = [
  {
    item: template('developer'),
    place: '[transform:translate(10%,-30px)_rotateY(-20deg)_scale(0.9)] group-hover:[transform:translate(12%,-42px)_rotateY(-12deg)_scale(0.9)]',
  },
  {
    item: template('modern'),
    place: '[transform:translate(-5%,16px)_rotateY(-20deg)] group-hover:[transform:translate(-7%,8px)_rotateY(-6deg)]',
  },
]

interface PanelProps {
  target: TemplateKind
  title: string
  description: string
  points: string[]
  action: string
  dark?: boolean
  delay?: number
  children: React.ReactNode
}

const Panel: React.FC<PanelProps> = ({ target, title, description, points, action, dark, delay, children }) => {
  const openBuilder = useOpenBuilder()
  return (
    <Reveal3D
      delay={delay}
      className={cn(
        'group rounded-3xl overflow-hidden flex flex-col',
        dark ? 'bg-[#14214F] text-white' : 'bg-[#DCE9FF] text-[#111827]',
      )}
    >
      <div aria-hidden="true" className="relative h-72 sm:h-96 overflow-hidden [perspective:1200px]">
        {children}
      </div>
      <div className={cn('relative flex-1 flex flex-col p-6 sm:p-10', dark ? 'bg-[#14214F]' : 'bg-[#DCE9FF]')}>
        <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight">{title}</h3>
        <p className={cn('mt-3 max-w-md text-base leading-relaxed', dark ? 'text-[#C6D3F5]' : 'text-[#334155]')}>
          {description}
        </p>
        <ul className="mt-6 mb-8 space-y-2.5 text-base">
          {points.map((point) => (
            <li key={point} className="flex items-start gap-3">
              <Check className={cn('w-5 h-5 mt-0.5 shrink-0', dark ? 'text-[#5AD1FF]' : 'text-[#2563EB]')} />
              {point}
            </li>
          ))}
        </ul>
        <Button
          variant={dark ? 'secondary' : 'primary'}
          size="lg"
          className={cn('mt-auto self-start', dark && 'text-[#14214F]')}
          rightIcon={<ArrowRight className="w-4 h-4" />}
          onClick={() => openBuilder(target)}
        >
          {action}
        </Button>
      </div>
    </Reveal3D>
  )
}

export const BuilderShowcase: React.FC = () => (
  <section id="builder-showcase" className="py-20 sm:py-28 bg-white scroll-mt-16">
    <Container size="lg">
      <Reveal3D className="text-center max-w-2xl mx-auto">
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#111827]">
          Two builders, one workspace
        </h2>
        <p className="mt-4 text-base sm:text-lg leading-relaxed text-balance text-[#475569]">
          Use the resume for job applications and the portfolio to show the work behind it.
        </p>
      </Reveal3D>

      <div className="mt-12 grid lg:grid-cols-2 gap-5">
        <Panel
          target="resume"
          title="Resume Builder"
          description="A clean A4 resume that hiring software can read and people can scan quickly."
          points={['Four ATS-friendly templates', 'Live preview while you type', 'PDF download with sharp text']}
          action="Build Your Resume"
        >
          {SHEETS.map(({ item, place }) => (
            <div
              key={item.id}
              className={cn('absolute left-1/2 top-10 sm:top-12 -ml-18 sm:-ml-28 w-36 sm:w-56 h-[272px] sm:h-[362px] origin-bottom', TURN, place)}
            >
              <ResumeSheet item={item} className="rounded-md shadow-[0_10px_34px_rgba(20,33,79,0.28)]" />
            </div>
          ))}
        </Panel>

        <Panel
          dark
          target="portfolio"
          title="Portfolio Builder"
          description="A personal website for your projects, ready to open on a phone or a laptop."
          points={['Four themes to choose from', 'Projects, skills and live links', 'Your own public link and QR code']}
          action="Create Your Portfolio"
          delay={0.12}
        >
          {SCREENS.map(({ item, place }) => (
            <div
              key={item.id}
              className={cn(
                'absolute inset-x-0 mx-auto top-14 sm:top-16 w-[78%] h-52 sm:h-[282px] rounded-xl overflow-hidden flex flex-col shadow-[0_24px_50px_-12px_rgba(3,8,30,0.7)]',
                TURN,
                place,
              )}
            >
              <span className="flex items-center gap-1.5 h-7 px-3 shrink-0 bg-[#E2E8F0]">
                {[0, 1, 2].map((n) => (
                  <span key={n} className="w-2 h-2 rounded-full bg-[#94A3B8]" />
                ))}
              </span>
              <div className="flex-1 min-h-0">
                <PortfolioScreen item={item} />
              </div>
            </div>
          ))}
        </Panel>
      </div>
    </Container>
  </section>
)

export default BuilderShowcase
