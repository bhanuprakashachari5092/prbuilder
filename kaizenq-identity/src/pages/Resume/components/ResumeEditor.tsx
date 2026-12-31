import React, { useState, useEffect } from 'react'
import {
  User,
  GraduationCap,
  Code2,
  FolderGit2,
  Briefcase,
  Award,
  Plus,
  Trash2,
  ChevronDown,
  ChevronUp,
  Tag,
  Eye,
  EyeOff,
  FileText,
  Sparkles,
} from 'lucide-react'
import { Button } from '../../../components/ui/Button.tsx'
import { GeminiAssistantModal } from '../../../components/ai/GeminiAssistantModal.tsx'
import { tidyUrl } from '../../Portfolio/validation.ts'
import type { GeminiAction, GeminiContext } from '../../../services/geminiService.ts'
import type {
  ResumeData,
  PersonalInfo,
  EducationEntry,
  ProjectEntry,
  ExperienceEntry,
  CertificationEntry,
  SectionVisibility,
} from '../types.ts'

export type AccordionSection =
  | 'personal'
  | 'summary'
  | 'education'
  | 'skills'
  | 'experience'
  | 'projects'
  | 'certifications'
  | 'additional'

export interface ResumeEditorProps {
  data: ResumeData
  onChange: (updated: ResumeData) => void
  activeSection?: AccordionSection
  onSectionChange?: (sec: AccordionSection) => void
}

export const ResumeEditor: React.FC<ResumeEditorProps> = ({
  data,
  onChange,
  activeSection,
  onSectionChange,
}) => {
  const [openSection, setOpenSection] = useState<AccordionSection>(activeSection || 'personal')

  // Keep openSection in sync with parent guided stepper
  useEffect(() => {
    if (activeSection) {
      setOpenSection(activeSection)
    }
  }, [activeSection])

  // Gemini AI Assistant Modal state
  const [geminiModal, setGeminiModal] = useState<{
    isOpen: boolean
    action: GeminiAction
    title: string
    originalText: string
    context?: GeminiContext
    onAccept: (improved: string) => void
  }>({
    isOpen: false,
    action: 'improve_summary',
    title: '',
    originalText: '',
    onAccept: () => {},
  })

  // Skill input temporary states
  const [newLang, setNewLang] = useState('')
  const [newFramework, setNewFramework] = useState('')
  const [newTool, setNewTool] = useState('')
  const [newSoft, setNewSoft] = useState('')

  const visibleSections: SectionVisibility = {
    summary: true,
    skills: true,
    education: true,
    experience: true,
    projects: true,
    certifications: true,
    additional: true,
    ...data.visibleSections,
  }

  const toggleVisibility = (secKey: keyof SectionVisibility) => {
    onChange({
      ...data,
      visibleSections: {
        ...visibleSections,
        [secKey]: !visibleSections[secKey],
      },
    })
  }

  // Updaters
  const updatePersonal = (field: keyof PersonalInfo, val: string) => {
    onChange({
      ...data,
      personalInfo: {
        ...data.personalInfo,
        [field]: val,
      },
    })
  }

  // Education Helpers
  const addEducation = () => {
    const newEdu: EducationEntry = {
      id: `edu_${Date.now()}`,
      institution: '',
      degree: '',
      fieldOfStudy: '',
      startDate: '',
      endDate: 'Present',
    }
    onChange({ ...data, education: [...data.education, newEdu] })
  }

  const removeEducation = (id: string) => {
    onChange({ ...data, education: data.education.filter((e) => e.id !== id) })
  }

  const updateEducation = (id: string, field: keyof EducationEntry, val: string) => {
    onChange({
      ...data,
      education: data.education.map((e) => (e.id === id ? { ...e, [field]: val } : e)),
    })
  }

  // Skills Helpers
  const addSkillTag = (
    category: 'languages' | 'frameworks' | 'tools' | 'softSkills',
    tag: string,
    clearInput: () => void,
  ) => {
    const trimmed = tag.trim()
    if (!trimmed || data.skills[category].includes(trimmed)) return
    onChange({
      ...data,
      skills: {
        ...data.skills,
        [category]: [...data.skills[category], trimmed],
      },
    })
    clearInput()
  }

  const removeSkillTag = (
    category: 'languages' | 'frameworks' | 'tools' | 'softSkills',
    tagToRemove: string,
  ) => {
    onChange({
      ...data,
      skills: {
        ...data.skills,
        [category]: data.skills[category].filter((t) => t !== tagToRemove),
      },
    })
  }

  // Projects Helpers
  const addProject = () => {
    const newProj: ProjectEntry = {
      id: `proj_${Date.now()}`,
      name: '',
      description: '',
      technologies: [],
      projectUrl: '',
      githubUrl: '',
    }
    onChange({ ...data, projects: [...data.projects, newProj] })
  }

  const removeProject = (id: string) => {
    onChange({ ...data, projects: data.projects.filter((p) => p.id !== id) })
  }

  const updateProject = (id: string, field: keyof ProjectEntry, val: any) => {
    onChange({
      ...data,
      projects: data.projects.map((p) => (p.id === id ? { ...p, [field]: val } : eProjectField(p, field, val))),
    })
  }

  const eProjectField = (p: ProjectEntry, field: keyof ProjectEntry, val: any) => {
    return { ...p, [field]: val }
  }

  // Experience Helpers
  const addExperience = () => {
    const newExp: ExperienceEntry = {
      id: `exp_${Date.now()}`,
      organization: '',
      role: '',
      startDate: '',
      endDate: 'Present',
      bullets: [''],
    }
    onChange({ ...data, experience: [...data.experience, newExp] })
  }

  const removeExperience = (id: string) => {
    onChange({ ...data, experience: data.experience.filter((e) => e.id !== id) })
  }

  const updateExperience = (id: string, field: keyof ExperienceEntry, val: any) => {
    onChange({
      ...data,
      experience: data.experience.map((e) => (e.id === id ? { ...e, [field]: val } : e)),
    })
  }

  // Certifications Helpers
  const addCertification = () => {
    const newCert: CertificationEntry = {
      id: `cert_${Date.now()}`,
      name: '',
      issuer: '',
      issueDate: '',
      credentialUrl: '',
    }
    onChange({ ...data, certifications: [...data.certifications, newCert] })
  }

  const removeCertification = (id: string) => {
    onChange({ ...data, certifications: data.certifications.filter((c) => c.id !== id) })
  }

  const updateCertification = (id: string, field: keyof CertificationEntry, val: string) => {
    onChange({
      ...data,
      certifications: data.certifications.map((c) => (c.id === id ? { ...c, [field]: val } : c)),
    })
  }

  const toggleSection = (s: AccordionSection) => {
    const next = openSection === s ? ('' as any) : s
    setOpenSection(next)
    if (next) {
      onSectionChange?.(next)
    }
  }

  return (
    <div className="divide-y divide-[#E2E8F0] border-b border-[#E2E8F0] no-print text-[#111827]">
      {/* 1. PERSONAL INFORMATION */}
      <div>
        <button
          type="button"
          onClick={() => toggleSection('personal')}
          className="w-full h-12 px-4 flex items-center justify-between text-left hover:bg-[#F8FAFC] transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <User className="w-4 h-4 shrink-0 text-[#2563EB]" />
            <div>
              <h3 className="text-sm font-semibold">Profile</h3>
            </div>
          </div>
          {openSection === 'personal' ? (
            <ChevronUp className="w-4 h-4 text-[#475569]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#475569]" />
          )}
        </button>

        {openSection === 'personal' && (
          <div className="px-4 pt-1 pb-5 space-y-3.5">

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[13px] font-medium text-[#475569] mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Alex Morgan"
                  value={data.personalInfo.fullName}
                  onChange={(e) => updatePersonal('fullName', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#B6C2D4] text-base sm:text-sm text-[#111827] focus:outline-none focus:border-[#2563EB]"
                />
              </div>

              <div>
                <label className="block text-[13px] font-medium text-[#475569] mb-1">
                  Job title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Full-Stack & Systems Engineer"
                  value={data.personalInfo.title}
                  onChange={(e) => updatePersonal('title', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#B6C2D4] text-base sm:text-sm text-[#111827] focus:outline-none focus:border-[#2563EB]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[13px] font-medium text-[#475569] mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  placeholder="you@domain.com"
                  value={data.personalInfo.email}
                  onChange={(e) => updatePersonal('email', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#B6C2D4] text-base sm:text-sm text-[#111827] focus:outline-none focus:border-[#2563EB]"
                />
              </div>

              <div>
                <label className="block text-[13px] font-medium text-[#475569] mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={data.personalInfo.phone}
                  onChange={(e) => updatePersonal('phone', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#B6C2D4] text-base sm:text-sm text-[#111827] focus:outline-none focus:border-[#2563EB]"
                />
              </div>

              <div>
                <label className="block text-[13px] font-medium text-[#475569] mb-1">
                  City
                </label>
                <input
                  type="text"
                  placeholder="Bangalore, India"
                  value={data.personalInfo.location}
                  onChange={(e) => updatePersonal('location', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#B6C2D4] text-base sm:text-sm text-[#111827] focus:outline-none focus:border-[#2563EB]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[13px] font-medium text-[#475569] mb-1">
                  LinkedIn
                </label>
                <input
                  type="url"
                  placeholder="https://linkedin.com/in/..."
                  value={data.personalInfo.linkedinUrl}
                  onChange={(e) => updatePersonal('linkedinUrl', e.target.value)}
                  onBlur={(e) => updatePersonal('linkedinUrl', tidyUrl(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#B6C2D4] text-base sm:text-sm text-[#111827] focus:outline-none focus:border-[#2563EB]"
                />
              </div>

              <div>
                <label className="block text-[13px] font-medium text-[#475569] mb-1">
                  GitHub
                </label>
                <input
                  type="url"
                  placeholder="https://github.com/..."
                  value={data.personalInfo.githubUrl}
                  onChange={(e) => updatePersonal('githubUrl', e.target.value)}
                  onBlur={(e) => updatePersonal('githubUrl', tidyUrl(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#B6C2D4] text-base sm:text-sm text-[#111827] focus:outline-none focus:border-[#2563EB]"
                />
              </div>

              <div>
                <label className="block text-[13px] font-medium text-[#475569] mb-1">
                  Portfolio
                </label>
                <input
                  type="url"
                  placeholder="https://alexmorgan.dev"
                  value={data.personalInfo.portfolioUrl}
                  onChange={(e) => updatePersonal('portfolioUrl', e.target.value)}
                  onBlur={(e) => updatePersonal('portfolioUrl', tidyUrl(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#B6C2D4] text-base sm:text-sm text-[#111827] focus:outline-none focus:border-[#2563EB]"
                />
              </div>
            </div>

            <div className="pt-1 border-t border-[#E2E8F0]">
              <div className="flex items-center justify-between text-[13px] text-[#475569]">
                <span>Professional Summary</span>
                <button
                  type="button"
                  onClick={() => toggleSection('summary')}
                  className="text-[13px] text-[#2563EB] font-semibold hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Open Guided Summary Editor →
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 2. PROFESSIONAL SUMMARY (STEP 2) */}
      <div id="resume-section-summary">
        <button
          type="button"
          onClick={() => toggleSection('summary')}
          className="w-full h-12 px-4 flex items-center justify-between text-left hover:bg-[#F8FAFC] transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <FileText className="w-4 h-4 shrink-0 text-[#2563EB]" />
            <div>
              <h3 className="text-sm font-semibold">Summary</h3>
            </div>
          </div>
          {openSection === 'summary' ? (
            <ChevronUp className="w-4 h-4 text-[#475569]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#475569]" />
          )}
        </button>

        {openSection === 'summary' && (
          <div className="px-4 pt-1 pb-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <span className="text-[13px] text-[#475569]">
                Visible on resume: {visibleSections.summary !== false ? 'Yes' : 'No'}
              </span>
              <button
                type="button"
                onClick={() => toggleVisibility('summary')}
                className="text-[13px] text-[#2563EB] font-medium hover:underline flex items-center gap-1 cursor-pointer"
              >
                {visibleSections.summary !== false ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                {visibleSections.summary !== false ? 'Hide from Resume' : 'Show on Resume'}
              </button>
            </div>

            {/* AI Assistant Quick Actions Bar */}
            <div className="flex flex-wrap items-center gap-2 p-2.5 rounded-xl bg-blue-50/60 border border-blue-200/80">
              <span className="text-[13px] font-semibold text-blue-900 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                Gemini AI Writing Tools:
              </span>
              <button
                type="button"
                onClick={() =>
                  setGeminiModal({
                    isOpen: true,
                    action: 'improve_summary',
                    title: 'Enhance Professional Summary with Gemini AI',
                    originalText:
                      data.personalInfo.summary ||
                      `${data.personalInfo.fullName || 'Software Engineer'} specializing in scalable systems.`,
                    context: { role: data.personalInfo.title },
                    onAccept: (improved) => updatePersonal('summary', improved),
                  })
                }
                className="px-2.5 py-1 text-[13px] font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition shadow-xs flex items-center gap-1 cursor-pointer"
              >
                <Sparkles className="w-3 h-3" />
                ATS Polish
              </button>
              <button
                type="button"
                onClick={() =>
                  setGeminiModal({
                    isOpen: true,
                    action: 'fix_grammar',
                    title: 'Fix Grammar & Tone',
                    originalText: data.personalInfo.summary,
                    context: { role: data.personalInfo.title },
                    onAccept: (improved) => updatePersonal('summary', improved),
                  })
                }
                className="px-2.5 py-1 text-[13px] font-medium rounded-lg bg-white border border-neutral-300 text-neutral-700 hover:bg-neutral-50 transition flex items-center gap-1 cursor-pointer"
              >
                Fix Grammar
              </button>
              <button
                type="button"
                onClick={() =>
                  setGeminiModal({
                    isOpen: true,
                    action: 'tailor_to_job',
                    title: 'Tailor Summary to Job Description',
                    originalText: data.personalInfo.summary,
                    context: { role: data.personalInfo.title },
                    onAccept: (improved) => updatePersonal('summary', improved),
                  })
                }
                className="px-2.5 py-1 text-[13px] font-medium rounded-lg bg-white border border-neutral-300 text-neutral-700 hover:bg-neutral-50 transition flex items-center gap-1 cursor-pointer"
              >
                Tailor to Job
              </button>
            </div>

            <div>
              <textarea
                rows={4}
                placeholder="2-3 impactful sentences highlighting your technical specialization, engineering strengths, and proven results..."
                value={data.personalInfo.summary}
                onChange={(e) => updatePersonal('summary', e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#B6C2D4] text-base sm:text-sm text-[#111827] focus:outline-none focus:border-[#2563EB] leading-relaxed"
              />
              <div className="flex items-center justify-between text-[13px] text-[#475569] mt-1.5 px-1">
                <span>
                  Words: {data.personalInfo.summary ? data.personalInfo.summary.trim().split(/\s+/).filter(Boolean).length : 0} • Characters: {data.personalInfo.summary.length}
                </span>
                <span className="text-[#2563EB]">Recommended: 40-70 words for highest ATS engagement</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 2. TECHNICAL SKILLS */}
      <div>
        <button
          type="button"
          onClick={() => toggleSection('skills')}
          className="w-full h-12 px-4 flex items-center justify-between text-left hover:bg-[#F8FAFC] transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <Code2 className="w-4 h-4 shrink-0 text-[#2563EB]" />
            <div>
              <h3 className="text-sm font-semibold">Skills</h3>
            </div>
          </div>
          {openSection === 'skills' ? (
            <ChevronUp className="w-4 h-4 text-[#475569]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#475569]" />
          )}
        </button>

        {openSection === 'skills' && (
          <div className="px-4 pt-1 pb-5 space-y-3.5">
            {/* Programming Languages */}
            <div>
              <label className="block text-[13px] font-medium text-[#475569] mb-1.5">
                Programming Languages
              </label>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {data.skills.languages.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#EFF6FF] text-[13px] font-medium text-[#2563EB] border border-[#BFDBFE]"
                  >
                    <span>{tag}</span>
                    <button
                      type="button"
                      onClick={() => removeSkillTag('languages', tag)}
                      className="text-[#475569] hover:text-red-500 cursor-pointer"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. TypeScript, Python, Go..."
                  value={newLang}
                  onChange={(e) => setNewLang(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      addSkillTag('languages', newLang, () => setNewLang(''))
                    }
                  }}
                  className="flex-1 px-3 py-1.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-[13px] text-[#111827] focus:outline-none focus:border-[#2563EB]"
                />
                <Button
                  variant="outline"
                  size="sm"
                  type="button"
                  onClick={() => addSkillTag('languages', newLang, () => setNewLang(''))}
                >
                  Add
                </Button>
              </div>
            </div>

            {/* Frameworks & Libraries */}
            <div>
              <label className="block text-[13px] font-medium text-[#475569] mb-1.5">
                Frameworks & Libraries
              </label>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {data.skills.frameworks.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#EFF6FF] text-[13px] font-medium text-[#2563EB] border border-[#BFDBFE]"
                  >
                    <span>{tag}</span>
                    <button
                      type="button"
                      onClick={() => removeSkillTag('frameworks', tag)}
                      className="text-[#475569] hover:text-red-500 cursor-pointer"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. React, Next.js, FastAPI..."
                  value={newFramework}
                  onChange={(e) => setNewFramework(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      addSkillTag('frameworks', newFramework, () => setNewFramework(''))
                    }
                  }}
                  className="flex-1 px-3 py-1.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-[13px] text-[#111827] focus:outline-none focus:border-[#2563EB]"
                />
                <Button
                  variant="outline"
                  size="sm"
                  type="button"
                  onClick={() => addSkillTag('frameworks', newFramework, () => setNewFramework(''))}
                >
                  Add
                </Button>
              </div>
            </div>

            {/* Tools & Infrastructure */}
            <div>
              <label className="block text-[13px] font-medium text-[#475569] mb-1.5">
                Tools & Platforms
              </label>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {data.skills.tools.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#EFF6FF] text-[13px] font-medium text-[#2563EB] border border-[#BFDBFE]"
                  >
                    <span>{tag}</span>
                    <button
                      type="button"
                      onClick={() => removeSkillTag('tools', tag)}
                      className="text-[#475569] hover:text-red-500 cursor-pointer"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. Docker, PostgreSQL, Redis, Git..."
                  value={newTool}
                  onChange={(e) => setNewTool(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      addSkillTag('tools', newTool, () => setNewTool(''))
                    }
                  }}
                  className="flex-1 px-3 py-1.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-[13px] text-[#111827] focus:outline-none focus:border-[#2563EB]"
                />
                <Button
                  variant="outline"
                  size="sm"
                  type="button"
                  onClick={() => addSkillTag('tools', newTool, () => setNewTool(''))}
                >
                  Add
                </Button>
              </div>
            </div>

            {/* Optional Soft Skills */}
            <div>
              <label className="block text-[13px] font-medium text-[#475569] mb-1.5">
                Optional Core Competencies & Soft Skills
              </label>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {data.skills.softSkills.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#EFF6FF] text-[13px] font-medium text-[#2563EB] border border-[#BFDBFE]"
                  >
                    <span>{tag}</span>
                    <button
                      type="button"
                      onClick={() => removeSkillTag('softSkills', tag)}
                      className="text-[#475569] hover:text-red-500 cursor-pointer"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. System Design, Technical Writing..."
                  value={newSoft}
                  onChange={(e) => setNewSoft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      addSkillTag('softSkills', newSoft, () => setNewSoft(''))
                    }
                  }}
                  className="flex-1 px-3 py-1.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-[13px] text-[#111827] focus:outline-none focus:border-[#2563EB]"
                />
                <Button
                  variant="outline"
                  size="sm"
                  type="button"
                  onClick={() => addSkillTag('softSkills', newSoft, () => setNewSoft(''))}
                >
                  Add
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 3. EDUCATION */}
      <div>
        <button
          type="button"
          onClick={() => toggleSection('education')}
          className="w-full h-12 px-4 flex items-center justify-between text-left hover:bg-[#F8FAFC] transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <GraduationCap className="w-4 h-4 shrink-0 text-[#2563EB]" />
            <div>
              <h3 className="text-sm font-semibold">Education</h3>
            </div>
          </div>
          {openSection === 'education' ? (
            <ChevronUp className="w-4 h-4 text-[#475569]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#475569]" />
          )}
        </button>

        {openSection === 'education' && (
          <div className="px-4 pt-1 pb-5 space-y-3.5">
            {data.education.length === 0 ? (
              <div className="text-center py-6 px-4 rounded-xl bg-[#F8FAFC] border border-dashed border-[#E2E8F0]">
                <p className="text-[13px] text-[#475569] mb-2">No education records added yet.</p>
                <Button
                  variant="outline"
                  size="sm"
                  type="button"
                  onClick={addEducation}
                  leftIcon={<Plus className="w-3.5 h-3.5" />}
                >
                  Add First Degree / Institution
                </Button>
              </div>
            ) : (
              data.education.map((edu, idx) => (
                <div
                  key={edu.id}
                  className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3 relative group"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[13px] text-[#2563EB]">
                      Education #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeEducation(edu.id)}
                      className="p-1 text-[#475569] hover:text-red-500 transition-colors cursor-pointer"
                      title="Remove entry"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[13px] font-medium text-[#475569] mb-1">
                        Institution Name *
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Bangalore Institute of Technology"
                        value={edu.institution}
                        onChange={(e) => updateEducation(edu.id, 'institution', e.target.value)}
                        className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#E2E8F0] text-[13px] text-[#111827] focus:outline-none focus:border-[#2563EB]"
                      />
                    </div>

                    <div>
                      <label className="block text-[13px] font-medium text-[#475569] mb-1">
                        Degree *
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Bachelor of Technology"
                        value={edu.degree}
                        onChange={(e) => updateEducation(edu.id, 'degree', e.target.value)}
                        className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#E2E8F0] text-[13px] text-[#111827] focus:outline-none focus:border-[#2563EB]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[13px] font-medium text-[#475569] mb-1">
                        Branch / Field of Study
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Computer Science"
                        value={edu.fieldOfStudy}
                        onChange={(e) => updateEducation(edu.id, 'fieldOfStudy', e.target.value)}
                        className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#E2E8F0] text-[13px] text-[#111827] focus:outline-none focus:border-[#2563EB]"
                      />
                    </div>

                    <div>
                      <label className="block text-[13px] font-medium text-[#475569] mb-1">
                        Timeframe (Start – End)
                      </label>
                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          placeholder="2022"
                          value={edu.startDate}
                          onChange={(e) => updateEducation(edu.id, 'startDate', e.target.value)}
                          className="w-1/2 px-2 py-1.5 rounded-lg bg-white border border-[#E2E8F0] text-[13px] text-[#111827] focus:outline-none"
                        />
                        <input
                          type="text"
                          placeholder="2026"
                          value={edu.endDate}
                          onChange={(e) => updateEducation(edu.id, 'endDate', e.target.value)}
                          className="w-1/2 px-2 py-1.5 rounded-lg bg-white border border-[#E2E8F0] text-[13px] text-[#111827] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[13px] font-medium text-[#475569] mb-1">
                        Grade / CGPA (Optional)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. 8.9 / 10 CGPA"
                        value={edu.grade || ''}
                        onChange={(e) => updateEducation(edu.id, 'grade', e.target.value)}
                        className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#E2E8F0] text-[13px] text-[#111827] focus:outline-none focus:border-[#2563EB]"
                      />
                    </div>
                  </div>
                </div>
              ))
            )}

            {data.education.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                type="button"
                onClick={addEducation}
                leftIcon={<Plus className="w-3.5 h-3.5" />}
                className="w-full"
              >
                Add Education Entry
              </Button>
            )}
          </div>
        )}
      </div>

      {/* 4. WORK EXPERIENCE */}
      <div>
        <button
          type="button"
          onClick={() => toggleSection('experience')}
          className="w-full h-12 px-4 flex items-center justify-between text-left hover:bg-[#F8FAFC] transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <Briefcase className="w-4 h-4 shrink-0 text-[#2563EB]" />
            <div>
              <h3 className="text-sm font-semibold">Work Experience</h3>
            </div>
          </div>
          {openSection === 'experience' ? (
            <ChevronUp className="w-4 h-4 text-[#475569]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#475569]" />
          )}
        </button>

        {openSection === 'experience' && (
          <div className="px-4 pt-1 pb-5 space-y-3.5">
            {data.experience.length === 0 ? (
              <div className="text-center py-6 px-4 rounded-xl bg-[#F8FAFC] border border-dashed border-[#E2E8F0]">
                <p className="text-[13px] text-[#475569] mb-2">No work experience entries added yet.</p>
                <Button
                  variant="outline"
                  size="sm"
                  type="button"
                  onClick={addExperience}
                  leftIcon={<Plus className="w-3.5 h-3.5" />}
                >
                  Add First Experience Entry
                </Button>
              </div>
            ) : (
              data.experience.map((exp, idx) => (
                <div
                  key={exp.id}
                  className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3 relative group"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[13px] text-[#2563EB]">
                      Role #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeExperience(exp.id)}
                      className="p-1 text-[#475569] hover:text-red-500 transition-colors cursor-pointer"
                      title="Remove role"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[13px] font-medium text-[#475569] mb-1">
                        Organization / Company *
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. KaizenQ Engineering Fellowship"
                        value={exp.organization}
                        onChange={(e) => updateExperience(exp.id, 'organization', e.target.value)}
                        className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#E2E8F0] text-[13px] text-[#111827] focus:outline-none focus:border-[#2563EB]"
                      />
                    </div>

                    <div>
                      <label className="block text-[13px] font-medium text-[#475569] mb-1">
                        Role / Title *
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Full-Stack Engineering Intern"
                        value={exp.role}
                        onChange={(e) => updateExperience(exp.id, 'role', e.target.value)}
                        className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#E2E8F0] text-[13px] text-[#111827] focus:outline-none focus:border-[#2563EB]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[13px] font-medium text-[#475569] mb-1">
                        Start Date
                      </label>
                      <input
                        type="text"
                        placeholder="Jan 2025"
                        value={exp.startDate}
                        onChange={(e) => updateExperience(exp.id, 'startDate', e.target.value)}
                        className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#E2E8F0] text-[13px] text-[#111827] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[13px] font-medium text-[#475569] mb-1">
                        End Date
                      </label>
                      <input
                        type="text"
                        placeholder="Present"
                        value={exp.endDate}
                        onChange={(e) => updateExperience(exp.id, 'endDate', e.target.value)}
                        className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#E2E8F0] text-[13px] text-[#111827] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-[13px] font-medium text-[#475569]">
                        Bullet Points (One bullet per line)
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setGeminiModal({
                            isOpen: true,
                            action: 'enhance_bullet',
                            title: `Polish Experience Bullets (${exp.role || exp.organization || 'Role'})`,
                            originalText: exp.bullets.join('\n') || 'Engineered scalable features and collaborated with team',
                            context: { role: exp.role, company: exp.organization },
                            onAccept: (improved) => {
                              const cleaned = improved
                                .split('\n')
                                .map((b) => b.replace(/^[•\-*]\s*/, '').trim())
                                .filter(Boolean)
                              updateExperience(exp.id, 'bullets', cleaned)
                            },
                          })
                        }
                        className="text-[13px] font-semibold text-blue-600 hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        AI Polish Bullets
                      </button>
                    </div>
                    <textarea
                      rows={3}
                      placeholder="Designed modular React components...&#10;Engineered low-latency API pipelines..."
                      value={exp.bullets.join('\n')}
                      onChange={(e) =>
                        updateExperience(
                          exp.id,
                          'bullets',
                          e.target.value.split('\n').filter((l) => l.trim().length > 0),
                        )
                      }
                      className="w-full px-3 py-2 rounded-lg bg-white border border-[#E2E8F0] text-[13px] text-[#111827] focus:outline-none focus:border-[#2563EB] leading-relaxed"
                    />
                  </div>
                </div>
              ))
            )}

            {data.experience.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                type="button"
                onClick={addExperience}
                leftIcon={<Plus className="w-3.5 h-3.5" />}
                className="w-full"
              >
                Add Work Experience
              </Button>
            )}
          </div>
        )}
      </div>

      {/* 5. KEY PROJECTS */}
      <div>
        <button
          type="button"
          onClick={() => toggleSection('projects')}
          className="w-full h-12 px-4 flex items-center justify-between text-left hover:bg-[#F8FAFC] transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <FolderGit2 className="w-4 h-4 shrink-0 text-[#2563EB]" />
            <div>
              <h3 className="text-sm font-semibold">Projects</h3>
            </div>
          </div>
          {openSection === 'projects' ? (
            <ChevronUp className="w-4 h-4 text-[#475569]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#475569]" />
          )}
        </button>

        {openSection === 'projects' && (
          <div className="px-4 pt-1 pb-5 space-y-3.5">
            {data.projects.length === 0 ? (
              <div className="text-center py-6 px-4 rounded-xl bg-[#F8FAFC] border border-dashed border-[#E2E8F0]">
                <p className="text-[13px] text-[#475569] mb-2">No projects added yet.</p>
                <Button
                  variant="outline"
                  size="sm"
                  type="button"
                  onClick={addProject}
                  leftIcon={<Plus className="w-3.5 h-3.5" />}
                >
                  Add First Project
                </Button>
              </div>
            ) : (
              data.projects.map((proj, idx) => (
                <div
                  key={proj.id}
                  className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3 relative group"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[13px] text-[#2563EB]">
                      Project #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeProject(proj.id)}
                      className="p-1 text-[#475569] hover:text-red-500 transition-colors cursor-pointer"
                      title="Remove project"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[13px] font-medium text-[#475569] mb-1">
                        Project Name *
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. NeuralTrace"
                        value={proj.name}
                        onChange={(e) => updateProject(proj.id, 'name', e.target.value)}
                        className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#E2E8F0] text-[13px] text-[#111827] focus:outline-none focus:border-[#2563EB]"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-[13px] font-medium text-[#475569]">
                          Technologies Used (Comma separated)
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            setGeminiModal({
                              isOpen: true,
                              action: 'suggest_skills',
                              title: `Suggest Tech Stack (${proj.name || 'Project'})`,
                              originalText: `${proj.name}: ${proj.description}`,
                              context: { technologies: proj.technologies },
                              onAccept: (improved) => {
                                const suggested = improved.split(',').map((s) => s.trim()).filter(Boolean)
                                const merged = Array.from(new Set([...proj.technologies, ...suggested]))
                                updateProject(proj.id, 'technologies', merged)
                              },
                            })
                          }
                          className="text-[13px] font-semibold text-blue-600 hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          Suggest Tech
                        </button>
                      </div>
                      <input
                        type="text"
                        placeholder="e.g. Python, FastAPI, Redis"
                        value={proj.technologies.join(', ')}
                        onChange={(e) =>
                          updateProject(
                            proj.id,
                            'technologies',
                            e.target.value.split(',').map((t) => t.trim()).filter(Boolean),
                          )
                        }
                        className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#E2E8F0] text-[13px] text-[#111827] focus:outline-none focus:border-[#2563EB]"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-[13px] font-medium text-[#475569]">
                        Short Description
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setGeminiModal({
                            isOpen: true,
                            action: 'improve_project',
                            title: `Polish Project (${proj.name || 'Project'})`,
                            originalText: proj.description || `${proj.name} application built with modern web technologies`,
                            context: { technologies: proj.technologies },
                            onAccept: (improved) => updateProject(proj.id, 'description', improved),
                          })
                        }
                        className="text-[13px] font-semibold text-blue-600 hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        AI Polish Description
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      placeholder="Engineered high-throughput engine achieving sub-10ms profiling..."
                      value={proj.description}
                      onChange={(e) => updateProject(proj.id, 'description', e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#E2E8F0] text-[13px] text-[#111827] focus:outline-none focus:border-[#2563EB] leading-relaxed"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[13px] font-medium text-[#475569] mb-1">
                        Live Demo URL (Optional)
                      </label>
                      <input
                        type="url"
                        placeholder="https://..."
                        value={proj.projectUrl || ''}
                        onChange={(e) => updateProject(proj.id, 'projectUrl', e.target.value)}
                        onBlur={(e) => updateProject(proj.id, 'projectUrl', tidyUrl(e.target.value))}
                        className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#E2E8F0] text-[13px] text-[#111827] focus:outline-none focus:border-[#2563EB]"
                      />
                    </div>

                    <div>
                      <label className="block text-[13px] font-medium text-[#475569] mb-1">
                        GitHub URL (Optional)
                      </label>
                      <input
                        type="url"
                        placeholder="https://github.com/..."
                        value={proj.githubUrl || ''}
                        onChange={(e) => updateProject(proj.id, 'githubUrl', e.target.value)}
                        onBlur={(e) => updateProject(proj.id, 'githubUrl', tidyUrl(e.target.value))}
                        className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#E2E8F0] text-[13px] text-[#111827] focus:outline-none focus:border-[#2563EB]"
                      />
                    </div>
                  </div>
                </div>
              ))
            )}

            {data.projects.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                type="button"
                onClick={addProject}
                leftIcon={<Plus className="w-3.5 h-3.5" />}
                className="w-full"
              >
                Add Project Entry
              </Button>
            )}
          </div>
        )}
      </div>

      {/* 6. CERTIFICATIONS */}
      <div>
        <button
          type="button"
          onClick={() => toggleSection('certifications')}
          className="w-full h-12 px-4 flex items-center justify-between text-left hover:bg-[#F8FAFC] transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <Award className="w-4 h-4 shrink-0 text-[#2563EB]" />
            <div>
              <h3 className="text-sm font-semibold">Certifications</h3>
            </div>
          </div>
          {openSection === 'certifications' ? (
            <ChevronUp className="w-4 h-4 text-[#475569]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#475569]" />
          )}
        </button>

        {openSection === 'certifications' && (
          <div className="px-4 pt-1 pb-5 space-y-3.5">
            {data.certifications.length === 0 ? (
              <div className="text-center py-6 px-4 rounded-xl bg-[#F8FAFC] border border-dashed border-[#E2E8F0]">
                <p className="text-[13px] text-[#475569] mb-2">No certifications added yet.</p>
                <Button
                  variant="outline"
                  size="sm"
                  type="button"
                  onClick={addCertification}
                  leftIcon={<Plus className="w-3.5 h-3.5" />}
                >
                  Add First Certification
                </Button>
              </div>
            ) : (
              data.certifications.map((cert) => (
                <div
                  key={cert.id}
                  className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2.5 relative group"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[13px] text-[#2563EB]">
                      Credential
                    </span>
                    <button
                      type="button"
                      onClick={() => removeCertification(cert.id)}
                      className="p-1 text-[#475569] hover:text-red-500 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="Certificate Name (e.g. AWS Cloud Practitioner)"
                      value={cert.name}
                      onChange={(e) => updateCertification(cert.id, 'name', e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#E2E8F0] text-[13px] text-[#111827] focus:outline-none focus:border-[#2563EB]"
                    />
                    <input
                      type="text"
                      placeholder="Issuing Body (e.g. Amazon Web Services)"
                      value={cert.issuer}
                      onChange={(e) => updateCertification(cert.id, 'issuer', e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#E2E8F0] text-[13px] text-[#111827] focus:outline-none focus:border-[#2563EB]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="Issue Date / Year (e.g. 2025)"
                      value={cert.issueDate}
                      onChange={(e) => updateCertification(cert.id, 'issueDate', e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#E2E8F0] text-[13px] text-[#111827] focus:outline-none focus:border-[#2563EB]"
                    />
                    <input
                      type="url"
                      placeholder="Credential Verification URL (Optional)"
                      value={cert.credentialUrl || ''}
                      onChange={(e) => updateCertification(cert.id, 'credentialUrl', e.target.value)}
                      onBlur={(e) => updateCertification(cert.id, 'credentialUrl', tidyUrl(e.target.value))}
                      className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#E2E8F0] text-[13px] text-[#111827] focus:outline-none focus:border-[#2563EB]"
                    />
                  </div>
                </div>
              ))
            )}

            {data.certifications.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                type="button"
                onClick={addCertification}
                leftIcon={<Plus className="w-3.5 h-3.5" />}
                className="w-full"
              >
                Add Certification
              </Button>
            )}
          </div>
        )}
      </div>

      {/* 7. ADDITIONAL INFORMATION */}
      <div>
        <button
          type="button"
          onClick={() => toggleSection('additional')}
          className="w-full h-12 px-4 flex items-center justify-between text-left hover:bg-[#F8FAFC] transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <Tag className="w-4 h-4 shrink-0 text-[#2563EB]" />
            <div>
              <h3 className="text-sm font-semibold">Achievements & Coursework</h3>
            </div>
          </div>
          {openSection === 'additional' ? (
            <ChevronUp className="w-4 h-4 text-[#475569]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#475569]" />
          )}
        </button>

        {openSection === 'additional' && (
          <div className="px-4 pt-1 pb-5 space-y-3.5">
            <div>
              <label className="block text-[13px] font-medium text-[#475569] mb-1">
                Honors & Achievements (One per line)
              </label>
              <textarea
                rows={2}
                placeholder="Top 1% builder at National Hackathon..."
                value={data.additional.achievements.join('\n')}
                onChange={(e) =>
                  onChange({
                    ...data,
                    additional: {
                      ...data.additional,
                      achievements: e.target.value.split('\n').filter((l) => l.trim().length > 0),
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-xl bg-white border border-[#B6C2D4] text-base sm:text-sm text-[#111827] focus:outline-none focus:border-[#2563EB]"
              />
            </div>

            <div>
              <label className="block text-[13px] font-medium text-[#475569] mb-1">
                Relevant University Coursework (Comma separated)
              </label>
              <input
                type="text"
                placeholder="Data Structures, Operating Systems, Database Systems"
                value={data.additional.coursework.join(', ')}
                onChange={(e) =>
                  onChange({
                    ...data,
                    additional: {
                      ...data.additional,
                      coursework: e.target.value.split(',').map((c) => c.trim()).filter(Boolean),
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-xl bg-white border border-[#B6C2D4] text-base sm:text-sm text-[#111827] focus:outline-none focus:border-[#2563EB]"
              />
            </div>

            <div>
              <label className="block text-[13px] font-medium text-[#475569] mb-1">
                Languages Spoken (Comma separated)
              </label>
              <input
                type="text"
                placeholder="English (Fluent), Hindi (Native)"
                value={data.additional.languages.join(', ')}
                onChange={(e) =>
                  onChange({
                    ...data,
                    additional: {
                      ...data.additional,
                      languages: e.target.value.split(',').map((l) => l.trim()).filter(Boolean),
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-xl bg-white border border-[#B6C2D4] text-base sm:text-sm text-[#111827] focus:outline-none focus:border-[#2563EB]"
              />
            </div>
          </div>
        )}
      </div>

      {/* SECTION VISIBILITY TOGGLE BAR */}
      <div className="px-4 py-3.5 space-y-2">
        <div className="flex items-center justify-between text-[13px]">
          <span className="text-sm font-semibold">
            Show or hide sections
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5 pt-1">
          {(
            [
              { key: 'summary', label: 'Summary' },
              { key: 'education', label: 'Education' },
              { key: 'skills', label: 'Skills' },
              { key: 'experience', label: 'Experience' },
              { key: 'projects', label: 'Projects' },
              { key: 'certifications', label: 'Certifications' },
              { key: 'additional', label: 'Coursework / Honors' },
            ] as const
          ).map(({ key, label }) => {
            const isVisible = visibleSections[key] !== false
            return (
              <button
                key={key}
                type="button"
                onClick={() => toggleVisibility(key)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[13px] font-medium transition-colors cursor-pointer border ${
                  isVisible
                    ? 'bg-[#EFF6FF] text-[#2563EB] border-[#BFDBFE]'
                    : 'bg-[#F8FAFC] text-[#475569] border-[#E2E8F0] line-through opacity-60'
                }`}
              >
                {isVisible ? <Eye className="w-3 h-3 text-[#2563EB]" /> : <EyeOff className="w-3 h-3" />}
                <span>{label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Gemini AI Assistant Modal */}
      <GeminiAssistantModal
        isOpen={geminiModal.isOpen}
        onClose={() => setGeminiModal((prev) => ({ ...prev, isOpen: false }))}
        onAccept={geminiModal.onAccept}
        action={geminiModal.action}
        title={geminiModal.title}
        originalText={geminiModal.originalText}
        context={geminiModal.context}
      />
    </div>
  )
}

export default ResumeEditor
