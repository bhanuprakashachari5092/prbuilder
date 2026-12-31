import React from 'react'
import type { TemplateItem } from '../../lib/constants.ts'
import { cn } from '../../lib/utils.ts'

const isMono = (item: TemplateItem) => item.id === 'developer' || item.id === 'technical'
const fontOf = (item: TemplateItem) => (isMono(item) ? 'font-mono' : item.id === 'classic-ats' ? 'font-serif' : 'font-sans')

/*
 * The drawings are sized in em, and 1em follows the size of the drawing itself.
 * So each one is a complete page that looks the same small or large.
 */

const WORK = [
  { name: 'CloudFlow', stack: 'React, Node.js', bars: [45, 70, 55, 90] },
  { name: 'Apex Deploy', stack: 'Go, Docker', bars: [80, 50, 95, 65] },
  { name: 'SyncDesk', stack: 'TypeScript', bars: [35, 60, 80, 50] },
]

/** A complete portfolio page in the theme's own colours. */
export const PortfolioScreen: React.FC<{ item: TemplateItem }> = ({ item }) => {
  const { bg, ink, accent, soft } = item.colors
  const mono = isMono(item)
  const creative = item.id === 'creative'
  const minimal = item.id === 'minimal'
  const onAccent = item.id === 'developer' ? '#0B1015' : '#FFFFFF'
  return (
    <div className="h-full w-full overflow-hidden [container-type:size]" style={{ background: bg, color: ink }}>
      <div className={cn('h-full flex flex-col p-[1.8em] leading-snug text-[min(calc(100cqw/42),calc(100cqh/27))]', fontOf(item))}>
        <div className="flex items-center justify-between font-semibold">
          <span className="text-[1.15em] font-bold">{mono ? '~/alex-rivera' : 'Alex Rivera'}</span>
          <span className="flex gap-[1.4em]">
            <span>Work</span>
            <span>Skills</span>
            <span style={{ color: accent }}>Contact</span>
          </span>
        </div>
        <p className={cn('mt-[0.7em] text-[3em] font-extrabold leading-[1.1] tracking-tight', minimal && 'font-semibold')}>
          {mono && <span style={{ color: accent }}>$ </span>}
          {creative ? (
            <>
              I design and <span style={{ color: accent }}>build</span> web apps
            </>
          ) : (
            'Full-Stack Developer'
          )}
        </p>
        <p className="mt-[0.6em] text-[1.15em] opacity-80">I build fast, reliable web apps with React and Node.js.</p>
        <span
          className={cn('mt-[1.1em] self-start px-[1.2em] py-[0.55em] font-bold', !minimal && 'rounded-[0.6em]')}
          style={{ background: accent, color: onAccent }}
        >
          View my projects
        </span>
        <div className="mt-[1.4em] flex-1 min-h-0 grid grid-cols-3 gap-[1em]">
          {WORK.map((work) => (
            <div
              key={work.name}
              className={cn('min-h-0 flex flex-col overflow-hidden p-[0.8em]', !minimal && 'rounded-[0.8em]')}
              style={{ background: soft }}
            >
              <span className="flex-1 min-h-0 flex items-end gap-[0.4em]">
                {work.bars.map((h, i) => (
                  <span key={i} className="flex-1 rounded-t-[0.2em]" style={{ height: `${h}%`, background: accent, opacity: 0.45 + i * 0.18 }} />
                ))}
              </span>
              <p className="mt-[0.6em] text-[1.1em] font-bold leading-tight">{work.name}</p>
              <p className="text-[0.9em] opacity-75">{work.stack}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

const JOBS = [
  { role: 'Full-Stack Intern', place: 'Northwind Labs', when: '2025', points: ['Built 12 React screens used every day', 'Cut page load time by 40%'] },
  { role: 'Web Team Lead', place: 'Coding Club', when: '2024', points: ['Led 6 students on the event site'] },
]
const SKILLS = ['React', 'TypeScript', 'Node.js', 'SQL', 'Docker', 'Git']

/** A complete A4 resume in the template's own style. */
export const ResumeSheet: React.FC<{ item: TemplateItem; className?: string }> = ({ item, className }) => {
  const { bg, ink, accent, soft } = item.colors
  const technical = item.id === 'technical'
  const classic = item.id === 'classic-ats'
  const twoTone = item.id === 'modern-professional'
  const minimal = item.id === 'minimal'

  const section = (title: string, body: React.ReactNode) => (
    <div>
      <p
        className={cn('mb-[0.45em] pb-[0.15em] text-[1.2em] font-bold', classic && 'uppercase text-[1.05em]', !minimal && 'border-b')}
        style={{ color: accent, borderColor: classic ? ink : soft }}
      >
        {technical && '# '}
        {title}
      </p>
      {body}
    </div>
  )

  return (
    <div className={cn('h-full w-full overflow-hidden shadow-lg [container-type:inline-size]', className)} style={{ background: bg, color: ink }}>
      <div className={cn('leading-[1.4]', technical ? 'text-[calc(100cqw/36)]' : 'text-[calc(100cqw/32)]', fontOf(item))}>
        <div
          className={cn('px-[2em] pt-[1.8em] pb-[1.1em]', classic && 'text-center', twoTone && 'pb-[1.5em]')}
          style={twoTone ? { background: accent, color: '#FFFFFF' } : undefined}
        >
          <p className={cn('text-[2.5em] font-bold leading-none', minimal && 'font-light')}>Alex Rivera</p>
          <p className="mt-[0.35em] text-[1.25em] font-semibold" style={twoTone ? undefined : { color: accent }}>
            Full-Stack Developer
          </p>
          <p className="mt-[0.3em] opacity-80">alex@example.com, Hyderabad</p>
        </div>
        <div className={cn('px-[2em] space-y-[1em]', twoTone && 'pt-[1.2em]')}>
          {section(
            'Experience',
            <div className="space-y-[0.6em]">
              {JOBS.map((job) => (
                <div key={job.role}>
                  <p className="flex justify-between gap-[1em] font-bold">
                    <span>{job.role}</span>
                    <span className="font-normal opacity-75">{job.when}</span>
                  </p>
                  <p className="opacity-75">{job.place}</p>
                  {job.points.map((point) => (
                    <p key={point} className="pl-[1em] -indent-[0.8em]">
                      {technical ? '> ' : '• '}
                      {point}
                    </p>
                  ))}
                </div>
              ))}
            </div>,
          )}
          {section(
            'Projects',
            <>
              <p className="font-bold">CloudFlow Analytics</p>
              <p>Live dashboard for cloud usage and cost</p>
            </>,
          )}
          {section(
            'Skills',
            technical || twoTone ? (
              <p className="flex flex-wrap gap-[0.4em]">
                {SKILLS.map((skill) => (
                  <span key={skill} className="rounded-[0.3em] px-[0.6em] py-[0.1em] font-medium" style={{ background: soft }}>
                    {skill}
                  </span>
                ))}
              </p>
            ) : (
              <p>{SKILLS.join(', ')}</p>
            ),
          )}
          {section(
            'Education',
            <p className="flex justify-between gap-[1em]">
              <span>
                <b>B.Tech</b>, Computer Science
              </span>
              <span className="opacity-75">2026</span>
            </p>,
          )}
        </div>
      </div>
    </div>
  )
}

export const Thumbnail: React.FC<{ item: TemplateItem }> = ({ item }) =>
  item.kind === 'portfolio' ? (
    <PortfolioScreen item={item} />
  ) : (
    <div className="h-full pt-5 px-[16.5%]" style={{ background: item.colors.soft }}>
      <ResumeSheet item={item} className="rounded-t-md" />
    </div>
  )
