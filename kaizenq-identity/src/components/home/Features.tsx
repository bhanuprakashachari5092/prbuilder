import React from 'react'
import { Check, FileDown, Globe, QrCode } from 'lucide-react'
import { Container } from '../ui/Container.tsx'
import { Reveal3D } from '../ui/Reveal3D.tsx'
import { cn } from '../../lib/utils.ts'
import resumeMockupPng from '../../assets/images/resume-mockup.png'
import portfolioMockupPng from '../../assets/images/portfolio-mockup.png'

const TURN = 'transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]'

interface TileProps {
  title: string
  description: string
  className?: string
  /** Text colour of the description, for tiles with a coloured background. */
  muted?: string
  delay?: number
  children: React.ReactNode
}

const Tile: React.FC<TileProps> = ({ title, description, className, muted = 'text-[#475569]', delay, children }) => (
  <Reveal3D delay={delay} className={cn('group relative rounded-3xl overflow-hidden flex flex-col', className)}>
    <div className="p-6 sm:p-8 pb-0 sm:pb-0">
      <h3 className="text-xl sm:text-2xl font-bold tracking-tight">{title}</h3>
      <p className={cn('mt-2 max-w-sm text-base leading-relaxed', muted)}>{description}</p>
    </div>
    <div className="relative flex-1 [perspective:1000px]" aria-hidden="true">
      {children}
    </div>
  </Reveal3D>
)

export const Features: React.FC = () => (
  <section id="features" className="relative scroll-mt-16 py-20 sm:py-28 bg-[#F7F9FC]">
    <Container size="lg">
      <Reveal3D className="max-w-2xl">
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#111827]">
          Everything you need to get noticed
        </h2>
        <p className="mt-4 text-base sm:text-lg leading-relaxed text-[#475569]">
          Tools that help students and professionals present their work clearly.
        </p>
      </Reveal3D>

      <div className="mt-12 grid grid-cols-1 md:grid-cols-6 gap-4 sm:gap-5">
        {/* Templates */}
        <Tile
          title="Professional templates"
          description="Four ATS-friendly resume layouts and four portfolio themes, ready to fill in."
          muted="text-[#DCE9FF]"
          className="md:col-span-6 lg:col-span-4 bg-[#2563EB] text-white"
        >
          <div className="relative h-48 sm:h-72 mt-6">
            <img
              src={portfolioMockupPng}
              alt=""
              loading="lazy"
              decoding="async"
              className={cn(
                'absolute left-[6%] top-4 w-[62%] rounded-xl shadow-xl [transform:rotateY(16deg)_rotateX(6deg)]',
                'group-hover:[transform:rotateY(4deg)_translateY(-10px)]',
                TURN,
              )}
            />
            <img
              src={resumeMockupPng}
              alt=""
              loading="lazy"
              decoding="async"
              className={cn(
                'absolute right-[7%] top-0 w-[36%] rounded-lg shadow-xl [transform:rotateY(-18deg)_rotateX(6deg)]',
                'group-hover:[transform:rotateY(-4deg)_translateY(-10px)]',
                TURN,
              )}
            />
          </div>
        </Tile>

        {/* Live preview */}
        <Tile
          title="Live preview"
          description="See the page change while you type."
          className="md:col-span-3 lg:col-span-2 bg-[#DCE9FF] text-[#111827]"
          delay={0.08}
        >
          <div className="p-6 sm:p-8 h-full flex flex-col justify-end gap-3">
            <p className="rounded-xl bg-white px-4 py-3 text-base text-[#111827]">
              Frontend Developer
              <span className="live-caret ml-0.5 inline-block h-5 w-0.5 translate-y-1 bg-[#2563EB]" />
            </p>
            <div
              className={cn(
                'rounded-xl bg-[#14214F] text-white p-5 origin-bottom [transform:rotateX(16deg)] group-hover:[transform:none]',
                TURN,
              )}
            >
              <p className="text-sm text-[#B9C9F2]">Alex Rivera</p>
              <p className="mt-1 text-2xl font-bold leading-tight">Frontend Developer</p>
              <span className="mt-4 block h-2 w-4/5 rounded-full bg-[#33447F]" />
              <span className="mt-2 block h-2 w-3/5 rounded-full bg-[#33447F]" />
            </div>
          </div>
        </Tile>

        {/* Editing */}
        <Tile
          title="Easy editing"
          description="Simple forms for each section. Drafts save on their own."
          className="md:col-span-3 lg:col-span-2 bg-white text-[#111827] border border-[#E2E8F0]"
        >
          <ul className="p-6 sm:p-8 space-y-2.5">
            {['Experience', 'Projects', 'Skills'].map((name, i) => (
              <li
                key={name}
                style={{ transitionDelay: `${i * 50}ms` }}
                className={cn(
                  'flex items-center justify-between rounded-xl bg-[#F1F5F9] px-4 py-3 text-base font-medium group-hover:translate-x-1.5',
                  TURN,
                )}
              >
                {name}
                <Check className="w-5 h-5 text-[#15803D]" />
              </li>
            ))}
          </ul>
        </Tile>

        {/* PDF */}
        <Tile
          title="PDF download"
          description="A4 pages with sharp, selectable text that hiring software can read."
          className="md:col-span-3 lg:col-span-2 bg-[#FFE7E1] text-[#111827]"
          delay={0.08}
        >
          <div className="relative h-full min-h-56 mt-6 overflow-hidden">
            <img
              src={resumeMockupPng}
              alt=""
              loading="lazy"
              decoding="async"
              className={cn(
                'absolute left-1/2 -ml-[32%] top-2 w-[64%] rounded-t-lg shadow-lg origin-bottom [transform:rotateX(22deg)]',
                'group-hover:[transform:rotateX(0deg)_translateY(-4px)]',
                TURN,
              )}
            />
            <span className="absolute right-6 bottom-6 w-14 h-14 rounded-2xl bg-[#C2371F] text-white flex items-center justify-center shadow-lg">
              <FileDown className="w-6 h-6" />
            </span>
          </div>
        </Tile>

        {/* Sharing */}
        <Tile
          title="One link to share"
          description="Publish your portfolio at a public link with a QR code people can scan."
          muted="text-[#B9C9F2]"
          className="md:col-span-3 lg:col-span-2 bg-[#14214F] text-white"
          delay={0.16}
        >
          <div className="p-6 sm:p-8 h-full flex flex-col items-center justify-end gap-4">
            <span
              className={cn(
                'rounded-2xl bg-white p-4 text-[#14214F] [transform:rotateY(-24deg)_rotateX(10deg)] group-hover:[transform:none]',
                TURN,
              )}
            >
              <QrCode className="w-24 h-24" strokeWidth={1.5} />
            </span>
            <p className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#24346F] px-3 py-3 text-sm font-medium">
              <Globe className="w-4 h-4 shrink-0 text-[#5AD1FF]" /> alex-rivera.prbuilder.xyz
            </p>
          </div>
        </Tile>

        {/* Responsive */}
        <Reveal3D className="group md:col-span-6 rounded-3xl overflow-hidden bg-[#E6F4EC] text-[#111827] grid md:grid-cols-2 items-center">
          <div className="p-6 sm:p-10">
            <h3 className="text-xl sm:text-2xl font-bold tracking-tight">Looks right on every screen</h3>
            <p className="mt-2 max-w-sm text-base leading-relaxed text-[#475569]">
              Portfolios adjust to phones, tablets and desktops, so your work reads well wherever it is opened.
            </p>
          </div>
          <div aria-hidden="true" className="relative h-60 sm:h-72 [perspective:1100px]">
            <div
              className={cn(
                'absolute left-[8%] top-8 w-[74%] rounded-xl border-[6px] border-[#1E293B] overflow-hidden shadow-xl',
                '[transform:rotateY(-14deg)] group-hover:[transform:rotateY(-3deg)]',
                TURN,
              )}
            >
              <img src={portfolioMockupPng} alt="" loading="lazy" decoding="async" className="block w-full" />
            </div>
            <div
              className={cn(
                'absolute right-[7%] top-20 w-[21%] aspect-[9/18] rounded-2xl border-[5px] border-[#1E293B] overflow-hidden shadow-xl bg-[#0B1230]',
                '[transform:rotateY(-14deg)_translateZ(60px)] group-hover:[transform:rotateY(-3deg)_translateZ(60px)]',
                TURN,
              )}
            >
              <img
                src={portfolioMockupPng}
                alt=""
                loading="lazy"
                decoding="async"
                className="block h-full w-full object-cover object-left-top"
              />
            </div>
          </div>
        </Reveal3D>
      </div>
    </Container>
  </section>
)

export default Features
