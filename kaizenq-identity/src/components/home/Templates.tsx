import React, { useState } from 'react'
import { motion } from 'motion/react'
import { ArrowRight, Check, ChevronLeft, ChevronRight, FileText, Globe } from 'lucide-react'
import { Container } from '../ui/Container.tsx'
import { Button } from '../ui/Button.tsx'
import { Reveal3D } from '../ui/Reveal3D.tsx'
import { Thumbnail } from './TemplateArt.tsx'
import { TEMPLATES_DATA, type TemplateKind } from '../../lib/constants.ts'
import { useOpenBuilder } from '../../hooks/useOpenBuilder.ts'
import { useReducedMotion } from '../../hooks/useReducedMotion.ts'
import { useMediaQuery } from '../../hooks/useMediaQuery.ts'
import { cn } from '../../lib/utils.ts'

const KINDS: { id: TemplateKind; label: string; icon: React.ReactNode }[] = [
  { id: 'portfolio', label: 'Portfolio themes', icon: <Globe className="w-4 h-4" /> },
  { id: 'resume', label: 'Resume templates', icon: <FileText className="w-4 h-4" /> },
]

export const Templates: React.FC = () => {
  const openBuilder = useOpenBuilder()
  const reduced = useReducedMotion()
  const isWide = useMediaQuery('(min-width: 768px)')
  const [kind, setKind] = useState<TemplateKind>('portfolio')
  const [active, setActive] = useState(0)

  const items = TEMPLATES_DATA.filter((t) => t.kind === kind)
  const selected = items[active]
  const step = (by: number) => setActive((i) => (i + by + items.length) % items.length)

  return (
    <section id="templates" className="py-20 sm:py-28 relative scroll-mt-16 bg-[#DCE9FF] overflow-hidden">
      <Container size="xl">
        <Reveal3D className="text-center max-w-2xl mx-auto">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#111827] tracking-tight">
            Pick a look that fits your work
          </h2>
          <p className="mt-3.5 text-base text-[#475569] leading-relaxed">
            Four portfolio themes and four resume templates. Some are paid upgrades. Switch whenever you like and your content stays the same.
          </p>
          <div className="mt-7 inline-flex p-1 rounded-xl bg-white shadow-sm">
            {KINDS.map((k) => (
              <button
                key={k.id}
                type="button"
                aria-pressed={kind === k.id}
                onClick={() => {
                  setKind(k.id)
                  setActive(0)
                }}
                className={cn(
                  'inline-flex items-center gap-2 px-3 sm:px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer',
                  kind === k.id ? 'bg-[#2563EB] text-white' : 'text-[#475569] hover:text-[#111827]',
                )}
              >
                {k.icon}
                {k.label}
              </button>
            ))}
          </div>
        </Reveal3D>

        {/* 3D coverflow */}
        <div className="relative mt-12 h-[330px] sm:h-[380px] [perspective:1300px]">
          {items.map((item, i) => {
            // Shortest way round, so the ring has no first or last card
            let offset = i - active
            if (offset > items.length / 2) offset -= items.length
            if (offset < -items.length / 2 + 0.5) offset += items.length
            const distance = Math.abs(offset)
            return (
              <motion.button
                key={item.id}
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Show ${item.name}`}
                aria-pressed={offset === 0}
                initial={false}
                animate={{
                  x: `${offset * (isWide ? 62 : 34)}%`,
                  z: distance * -220,
                  rotateY: reduced ? 0 : offset * -34,
                  opacity: distance > 1 ? 0.35 : 1,
                }}
                transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 130, damping: 20 }}
                style={{ zIndex: 10 - distance }}
                className="absolute inset-y-0 inset-x-0 mx-auto w-[min(460px,80vw)] rounded-2xl overflow-hidden text-left shadow-[0_30px_60px_-20px_rgba(20,33,79,0.45)] cursor-pointer focus-visible:outline-3 focus-visible:outline-[#2563EB]"
              >
                <Thumbnail item={item} />
              </motion.button>
            )
          })}
        </div>

        <div className="mt-8 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => step(-1)}
            aria-label="Previous template"
            className="w-11 h-11 rounded-xl bg-white shadow-sm flex items-center justify-center text-[#111827] hover:text-[#2563EB] cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <p className="min-w-44 text-center text-lg font-bold text-[#111827]" aria-live="polite">
            {selected.name}
          </p>
          <button
            type="button"
            onClick={() => step(1)}
            aria-label="Next template"
            className="w-11 h-11 rounded-xl bg-white shadow-sm flex items-center justify-center text-[#111827] hover:text-[#2563EB] cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        <motion.div
          key={selected.id}
          initial={reduced ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="mt-4 max-w-2xl mx-auto text-center"
        >
          <p className="text-base text-[#334155] leading-relaxed">
            {selected.description} Good for {selected.recommendedFor}.
          </p>
          <ul className="mt-4 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-[#334155]">
            {selected.features.map((feature) => (
              <li key={feature} className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[#2563EB]" />
                {feature}
              </li>
            ))}
          </ul>
          <Button
            variant="primary"
            size="lg"
            className="mt-7"
            rightIcon={<ArrowRight className="w-4 h-4" />}
            onClick={() => openBuilder(kind)}
          >
            {kind === 'portfolio' ? 'Open Portfolio Studio' : 'Open Resume Builder'}
          </Button>
        </motion.div>
      </Container>
    </section>
  )
}

export default Templates
