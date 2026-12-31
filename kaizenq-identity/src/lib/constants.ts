/**
 * KaizenQ Identity — Application Constants
 * Shaivika Groups × KaizenQ | Student Professional Identity Platform
 */

export const SITE_CONFIG = {
  name: 'PR Builder',
  shortName: 'PR Builder',
  brandPartner: 'Shaivikait Technologies',
  parentCompany: 'Shaivikait Technologies',
  parentCompanyUrl: 'https://www.shaivikaittechnologies.in',
  poweredByText: 'Powered by Shaivikait Technologies',
  poweredByUrl: 'https://www.shaivikaittechnologies.in',
  collaborationText: 'Powered by Shaivikait Technologies (www.shaivikaittechnologies.in)',
  tagline: 'ATS Resumes, 3D Portfolios & Verified Custom Domains',
  description:
    'PR Builder by Shaivikait Technologies: build an ATS-friendly resume, a live portfolio and a personal custom domain.',
  version: '2.4.0',
  cohortSize: '350 Participants Rollout',
  eventTag: 'Shaivikait Technologies • PR Builder',
  links: {
    website: 'https://www.prbuilder.xyz',
    parentWebsite: 'https://www.shaivikaittechnologies.in',
    github: 'https://github.com/bhanuprakashachari5092/prbuilder',
    twitter: 'https://twitter.com/prbuilder_xyz',
    discord: 'https://discord.gg/prbuilder',
  },
} as const

export const NAV_LINKS = [
  { label: 'Features', href: '#features' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Portfolio Preview', href: '#preview' },
  { label: 'Templates', href: '#templates' },
  { label: 'Domains', href: '#domains' },
  { label: 'FUSION 2K26', href: '#fusion-2k26' },
] as const

export interface FeatureItem {
  id: string
  title: string
  description: string
  iconName: 'FileText' | 'Globe' | 'GitBranch' | 'Award' | 'QrCode' | 'Sparkles' | 'Bot'
  badge?: string
  highlights: string[]
}

export const CORE_FEATURES: FeatureItem[] = [
  {
    id: 'resume',
    title: 'Professional Resume',
    description:
      'Engineered for ATS compliance and recruiter readability with LaTeX-grade typography and structured formatting.',
    iconName: 'FileText',
    badge: 'ATS-Optimized',
    highlights: ['Single-page & multi-page layouts', 'Instant PDF-ready structure', 'Keyword relevance hierarchy'],
  },
  {
    id: 'portfolio',
    title: 'Personal Portfolio',
    description:
      'Turn your profile into a blazing fast, responsive portfolio without writing boilerplate or configuring servers.',
    iconName: 'Globe',
    badge: 'Responsive Web',
    highlights: ['Curated dark & minimal aesthetics', 'Interactive project embeds', 'Sub-second page speeds'],
  },
  {
    id: 'projects',
    title: 'Project Showcase',
    description:
      'Highlight your best GitHub repositories, tech stacks, live demos, and verified project contributions.',
    iconName: 'GitBranch',
    badge: 'Live Demos',
    highlights: ['Automated tech stack categorization', 'Repository metrics and stars', 'Live demo and README links'],
  },
  {
    id: 'shareable-profile',
    title: 'Shareable Profile',
    description:
      'Distribute your verified student profile via a clean public URL or high-resolution scannable QR card.',
    iconName: 'QrCode',
    badge: 'Recruiter Ready',
    highlights: ['One-tap scannable QR cards', 'Direct portfolio web link', 'Tamper-evident student verification'],
  },
  {
    id: 'xyz-domain',
    title: 'Custom Domain Support',
    description:
      'Personal .xyz handle routing workflow prepared for eligible bootcamp and FUSION 2K26 participants.',
    iconName: 'Sparkles',
    badge: 'Cohort Workflow',
    highlights: ['Automated edge DNS routing preview', 'Personal builder handle workflow', 'SSL certificate architecture'],
  },
  {
    id: 'ai-assistance',
    title: 'Future AI Assistance',
    description:
      'Architected for upcoming AI-assisted bullet point polishing, skills gap analysis, and tailored role recommendations.',
    iconName: 'Award',
    badge: 'Next Phase',
    highlights: ['Context-aware accomplishment phrasing', 'ATS keyword density audit', 'Role-specific portfolio tuning'],
  },
]

export interface StepItem {
  number: string
  title: string
  description: string
  detail: string
}

export const HOW_IT_WORKS_STEPS: StepItem[] = [
  {
    number: '01',
    title: 'Build your profile',
    description: 'Input your academic background, technical skills, project links, and hackathon accomplishments.',
    detail: 'Fast structured form input designed specifically for engineering students.',
  },
  {
    number: '02',
    title: 'Create your resume and portfolio',
    description: 'Select a curated engineering layout tailored for typography balance and instant readability.',
    detail: 'Simultaneously generates an ATS-grade resume and a live interactive web portfolio.',
  },
  {
    number: '03',
    title: 'Publish and share your professional identity',
    description: 'Share your verified public portfolio URL, download your resume, and connect your .xyz handle.',
    detail: 'Distribute via QR code cards, LinkedIn, and recruiter applications worldwide.',
  },
]

export type TemplateKind = 'portfolio' | 'resume'

export interface TemplateItem {
  /** Matches PortfolioThemeId or ResumeTemplateId in the builders. */
  id: string
  kind: TemplateKind
  name: string
  description: string
  /** Completes the sentence "Good for ...". */
  recommendedFor: string
  features: string[]
  colors: { bg: string; ink: string; accent: string; soft: string }
}

/** The themes and templates that the builders really offer. */
export const TEMPLATES_DATA: TemplateItem[] = [
  {
    id: 'developer',
    kind: 'portfolio',
    name: 'Developer',
    description: 'A dark terminal look with monospace type and green accents.',
    recommendedFor: 'backend and systems engineers',
    features: ['Terminal-style headings', 'High-contrast dark theme'],
    colors: { bg: '#0B1015', ink: '#F1F5F9', accent: '#34D399', soft: '#1C2833' },
  },
  {
    id: 'minimal',
    kind: 'portfolio',
    name: 'Minimal',
    description: 'Black, white and plenty of space, so the work does the talking.',
    recommendedFor: 'anyone who wants a quiet, timeless page',
    features: ['Light and dark modes', 'Generous white space'],
    colors: { bg: '#FAFAFA', ink: '#18181B', accent: '#18181B', soft: '#E4E4E7' },
  },
  {
    id: 'creative',
    kind: 'portfolio',
    name: 'Creative',
    description: 'Deep violet with bright gradient accents and bold headings.',
    recommendedFor: 'designers and front-end developers',
    features: ['Gradient accents', 'Expressive headings'],
    colors: { bg: '#0D0B18', ink: '#FFFFFF', accent: '#EC4899', soft: '#2A2356' },
  },
  {
    id: 'modern',
    kind: 'portfolio',
    name: 'Modern',
    description: 'Clean white cards with blue accents that are quick to scan.',
    recommendedFor: 'full-stack developers and product teams',
    features: ['Card-based layout', 'Bright, readable theme'],
    colors: { bg: '#F7F9FC', ink: '#111827', accent: '#2563EB', soft: '#DBE7FB' },
  },
  {
    id: 'classic-ats',
    kind: 'resume',
    name: 'Classic ATS',
    description: 'A single column with standard headings that applicant tracking systems can read.',
    recommendedFor: 'large companies and campus placements',
    features: ['Single-column layout', 'Standard section headings'],
    colors: { bg: '#FFFFFF', ink: '#111827', accent: '#111827', soft: '#D5DCE6' },
  },
  {
    id: 'minimal',
    kind: 'resume',
    name: 'Minimal',
    description: 'Balanced type with light divider lines, on screen or on paper.',
    recommendedFor: 'one-page resumes',
    features: ['Subtle dividers', 'Print-ready A4'],
    colors: { bg: '#FFFFFF', ink: '#27272A', accent: '#52525B', soft: '#E4E4E7' },
  },
  {
    id: 'modern-professional',
    kind: 'resume',
    name: 'Modern Professional',
    description: 'A two-tone header that puts your name and role first.',
    recommendedFor: 'experienced engineers and managers',
    features: ['Two-tone header', 'Compact sections'],
    colors: { bg: '#FFFFFF', ink: '#111827', accent: '#2563EB', soft: '#BCD3FB' },
  },
  {
    id: 'technical',
    kind: 'resume',
    name: 'Technical',
    description: 'Monospace details and skill chips that make room for your tech stack.',
    recommendedFor: 'developers with several projects to show',
    features: ['Skill chips', 'Project highlights'],
    colors: { bg: '#FFFFFF', ink: '#0F172A', accent: '#0F766E', soft: '#CDEBE6' },
  },
]

export const MOCK_STUDENT_PREVIEW = {
  name: 'Alex Morgan',
  handle: 'alexmorgan.dev',
  role: 'Full-Stack & Systems Engineer',
  institution: 'School of Computer Science',
  location: 'San Francisco, CA',
  bio: 'Building distributed systems, agentic workflows, and high-performance web applications.',
  githubUrl: 'https://github.com/alex-dev',
  skills: [
    'TypeScript',
    'React',
    'Next.js',
    'Python',
    'FastAPI',
    'PostgreSQL',
    'Docker',
    'Tailwind CSS',
    'Git',
  ],
  projects: [
    {
      title: 'NeuralTrace',
      tagline: 'Distributed LLM evaluation and latency profiling engine',
      stars: 142,
      tags: ['Python', 'FastAPI', 'Redis'],
      metrics: '3.4k Monthly Queries',
    },
    {
      title: 'HyperCanvas',
      tagline: 'Real-time collaborative whiteboard with CRDT conflict resolution',
      stars: 89,
      tags: ['TypeScript', 'WebSockets', 'Canvas API'],
      metrics: '<12ms Sync Latency',
    },
  ],
  certifications: [
    {
      title: 'National Hackathon Top 10 Builder',
      issuer: 'Engineering Innovation Forum',
      date: '2026',
      verified: true,
    },
    {
      title: 'AWS Certified Cloud Practitioner',
      issuer: 'Amazon Web Services',
      date: '2025',
      verified: true,
    },
  ],
}
