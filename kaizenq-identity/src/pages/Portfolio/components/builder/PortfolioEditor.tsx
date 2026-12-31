import React, { useState, useEffect, useRef } from 'react'
import {
  User,
  Code2,
  FolderGit2,
  Briefcase,
  GraduationCap,
  Award,
  Send,
  Eye,
  EyeOff,
  Plus,
  Trash2,
  ChevronDown,
  ChevronUp,
  ArrowUp,
  ArrowDown,
  Sliders,
  Upload,
  Camera,
  X,
  Sparkles,
} from 'lucide-react'
import { Button } from '../../../../components/ui/Button.tsx'
import { validatePortfolio, tidyUrl } from '../../validation.ts'
import { PhotoOptions } from '../../../../components/ui/PhotoOptions.tsx'
import { isUploadedPicture, PICTURE_TYPES, prepareCover } from '../../../../lib/pictures.ts'
import { GeminiAssistantModal } from '../../../../components/ai/GeminiAssistantModal.tsx'
import type { GeminiAction, GeminiContext } from '../../../../services/geminiService.ts'
import type {
  PortfolioData,
  PersonalProfile,
  PortfolioEducation,
  PortfolioProject,
  PortfolioExperience,
  PortfolioAchievement,
  PortfolioCertification,
  PortfolioSocialLink,
  SectionVisibility,
} from '../../types.ts'

export type PortfolioAccordionSection =
  | 'visibility'
  | 'profile'
  | 'skills'
  | 'projects'
  | 'experience'
  | 'education'
  | 'achievements'
  | 'contact'

export interface PortfolioEditorProps {
  data: PortfolioData
  onChange: (updated: PortfolioData) => void
  activeSection?: PortfolioAccordionSection
  onSectionChange?: (sec: PortfolioAccordionSection) => void
}

export const PortfolioEditor: React.FC<PortfolioEditorProps> = ({
  data,
  onChange,
  activeSection,
  onSectionChange,
}) => {
  const [openSection, setOpenSection] = useState<PortfolioAccordionSection>(activeSection || 'profile')

  useEffect(() => {
    if (activeSection) {
      setOpenSection(activeSection)
    }
  }, [activeSection])

  const handleSetOpenSection = (sec: PortfolioAccordionSection) => {
    setOpenSection(sec)
    onSectionChange?.(sec)
  }

  const [geminiModal, setGeminiModal] = useState<{
    isOpen: boolean
    action: GeminiAction
    title: string
    originalText: string
    context?: GeminiContext
    onAccept: (improved: string) => void
  }>({
    isOpen: false,
    action: 'improve_project',
    title: '',
    originalText: '',
    onAccept: () => {},
  })

  // Real-time validation issues for inline display
  const validation = validatePortfolio(data)

  const [projectUploadingId, setProjectUploadingId] = useState<string | null>(null)
  const [projectUploadError, setProjectUploadError] = useState<{ id: string; message: string } | null>(null)

  // Preparing a picture takes a moment. This keeps anything typed meanwhile.
  const latest = useRef(data)
  useEffect(() => {
    latest.current = data
  }, [data])

  const handlePhoto = (photoUrl: string) => {
    const now = latest.current
    onChange({ ...now, profile: { ...now.profile, photoUrl } })
  }

  const handleProjectImageFile = async (projId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setProjectUploadError(null)
    setProjectUploadingId(projId)
    try {
      const others = latest.current.projects.filter((p) => p.id !== projId).map((p) => p.imageUrl)
      const imageUrl = await prepareCover(file, others)
      const now = latest.current
      onChange({ ...now, projects: now.projects.map((p) => (p.id === projId ? { ...p, imageUrl } : p)) })
    } catch (err) {
      setProjectUploadError({ id: projId, message: err instanceof Error ? err.message : 'The picture was not added. Try again.' })
    } finally {
      setProjectUploadingId(null)
    }
  }

  const [brokenPhoto, setBrokenPhoto] = useState<string | null>(null)
  const isPhotoBroken = Boolean(data.profile.photoUrl) && brokenPhoto === data.profile.photoUrl

  // Temporary skill tag inputs
  const [newLang, setNewLang] = useState('')
  const [newFramework, setNewFramework] = useState('')
  const [newTool, setNewTool] = useState('')
  const [newOther, setNewOther] = useState('')

  // New social link temporary inputs
  const [newSocialPlatform, setNewSocialPlatform] = useState('')
  const [newSocialUrl, setNewSocialUrl] = useState('')

  // Profile updaters
  const updateProfile = (field: keyof PersonalProfile, value: string) => {
    onChange({
      ...data,
      profile: {
        ...data.profile,
        [field]: value,
      },
    })
  }

  // Section visibility updater
  const toggleVisibility = (section: keyof SectionVisibility) => {
    onChange({
      ...data,
      sectionVisibility: {
        ...data.sectionVisibility,
        [section]: !data.sectionVisibility[section],
      },
    })
  }

  // Skills helpers
  const addTag = (category: keyof PortfolioData['skills'], val: string, clearFn: () => void) => {
    const trimmed = val.trim()
    if (!trimmed || data.skills[category].includes(trimmed)) return
    onChange({
      ...data,
      skills: {
        ...data.skills,
        [category]: [...data.skills[category], trimmed],
      },
    })
    clearFn()
  }

  const removeTag = (category: keyof PortfolioData['skills'], tagToRemove: string) => {
    onChange({
      ...data,
      skills: {
        ...data.skills,
        [category]: data.skills[category].filter((t) => t !== tagToRemove),
      },
    })
  }

  const moveTag = (
    category: keyof PortfolioData['skills'],
    index: number,
    direction: 'left' | 'right',
  ) => {
    const arr = [...data.skills[category]]
    const targetIdx = direction === 'left' ? index - 1 : index + 1
    if (targetIdx < 0 || targetIdx >= arr.length) return
    const temp = arr[index]
    arr[index] = arr[targetIdx]
    arr[targetIdx] = temp
    onChange({
      ...data,
      skills: {
        ...data.skills,
        [category]: arr,
      },
    })
  }

  // Projects helpers
  const addProject = () => {
    const newProj: PortfolioProject = {
      id: `proj-${Date.now()}`,
      title: '',
      description: '',
      technologies: [],
      githubUrl: '',
      liveUrl: '',
      imageUrl: '',
    }
    onChange({
      ...data,
      projects: [...data.projects, newProj],
    })
  }

  const updateProject = (id: string, updates: Partial<PortfolioProject>) => {
    onChange({
      ...data,
      projects: data.projects.map((p) => (p.id === id ? { ...p, ...updates } : p)),
    })
  }

  const removeProject = (id: string) => {
    onChange({
      ...data,
      projects: data.projects.filter((p) => p.id !== id),
    })
  }

  const moveProject = (index: number, direction: 'up' | 'down') => {
    const newProjects = [...data.projects]
    const targetIdx = direction === 'up' ? index - 1 : index + 1
    if (targetIdx < 0 || targetIdx >= newProjects.length) return
    const temp = newProjects[index]
    newProjects[index] = newProjects[targetIdx]
    newProjects[targetIdx] = temp
    onChange({
      ...data,
      projects: newProjects,
    })
  }

  // Experience helpers
  const addExperience = () => {
    const newExp: PortfolioExperience = {
      id: `exp-${Date.now()}`,
      organization: '',
      role: '',
      startDate: '',
      endDate: 'Present',
      description: '',
    }
    onChange({
      ...data,
      experience: [...data.experience, newExp],
    })
  }

  const updateExperience = (id: string, updates: Partial<PortfolioExperience>) => {
    onChange({
      ...data,
      experience: data.experience.map((e) => (e.id === id ? { ...e, ...updates } : e)),
    })
  }

  const removeExperience = (id: string) => {
    onChange({
      ...data,
      experience: data.experience.filter((e) => e.id !== id),
    })
  }

  const moveExperience = (index: number, direction: 'up' | 'down') => {
    const newExp = [...data.experience]
    const targetIdx = direction === 'up' ? index - 1 : index + 1
    if (targetIdx < 0 || targetIdx >= newExp.length) return
    const temp = newExp[index]
    newExp[index] = newExp[targetIdx]
    newExp[targetIdx] = temp
    onChange({
      ...data,
      experience: newExp,
    })
  }

  // Education helpers
  const addEducation = () => {
    const newEdu: PortfolioEducation = {
      id: `edu-${Date.now()}`,
      institution: '',
      degree: '',
      specialization: '',
      startDate: '',
      endDate: '',
      grade: '',
    }
    onChange({
      ...data,
      education: [...data.education, newEdu],
    })
  }

  const updateEducation = (id: string, updates: Partial<PortfolioEducation>) => {
    onChange({
      ...data,
      education: data.education.map((e) => (e.id === id ? { ...e, ...updates } : e)),
    })
  }

  const removeEducation = (id: string) => {
    onChange({
      ...data,
      education: data.education.filter((e) => e.id !== id),
    })
  }

  const moveEducation = (index: number, direction: 'up' | 'down') => {
    const newEdu = [...data.education]
    const targetIdx = direction === 'up' ? index - 1 : index + 1
    if (targetIdx < 0 || targetIdx >= newEdu.length) return
    const temp = newEdu[index]
    newEdu[index] = newEdu[targetIdx]
    newEdu[targetIdx] = temp
    onChange({
      ...data,
      education: newEdu,
    })
  }

  // Achievements & Certifications helpers
  const addAchievement = () => {
    const newAch: PortfolioAchievement = {
      id: `ach-${Date.now()}`,
      title: '',
      description: '',
    }
    onChange({
      ...data,
      achievements: [...data.achievements, newAch],
    })
  }

  const updateAchievement = (id: string, updates: Partial<PortfolioAchievement>) => {
    onChange({
      ...data,
      achievements: data.achievements.map((a) => (a.id === id ? { ...a, ...updates } : a)),
    })
  }

  const removeAchievement = (id: string) => {
    onChange({
      ...data,
      achievements: data.achievements.filter((a) => a.id !== id),
    })
  }

  const moveAchievement = (index: number, direction: 'up' | 'down') => {
    const newAch = [...data.achievements]
    const targetIdx = direction === 'up' ? index - 1 : index + 1
    if (targetIdx < 0 || targetIdx >= newAch.length) return
    const temp = newAch[index]
    newAch[index] = newAch[targetIdx]
    newAch[targetIdx] = temp
    onChange({
      ...data,
      achievements: newAch,
    })
  }

  const addCertification = () => {
    const newCert: PortfolioCertification = {
      id: `cert-${Date.now()}`,
      name: '',
      issuer: '',
      issueDate: '',
      credentialUrl: '',
    }
    onChange({
      ...data,
      certifications: [...data.certifications, newCert],
    })
  }

  const updateCertification = (id: string, updates: Partial<PortfolioCertification>) => {
    onChange({
      ...data,
      certifications: data.certifications.map((c) => (c.id === id ? { ...c, ...updates } : c)),
    })
  }

  const removeCertification = (id: string) => {
    onChange({
      ...data,
      certifications: data.certifications.filter((c) => c.id !== id),
    })
  }

  const moveCertification = (index: number, direction: 'up' | 'down') => {
    const newCert = [...data.certifications]
    const targetIdx = direction === 'up' ? index - 1 : index + 1
    if (targetIdx < 0 || targetIdx >= newCert.length) return
    const temp = newCert[index]
    newCert[index] = newCert[targetIdx]
    newCert[targetIdx] = temp
    onChange({
      ...data,
      certifications: newCert,
    })
  }

  // Social Links helpers
  const addSocialLink = () => {
    if (!newSocialPlatform.trim() || !newSocialUrl.trim()) return
    const newLink: PortfolioSocialLink = {
      id: `social-${Date.now()}`,
      platform: newSocialPlatform.trim(),
      url: newSocialUrl.trim(),
    }
    onChange({
      ...data,
      contact: {
        ...data.contact,
        socialLinks: [...data.contact.socialLinks, newLink],
      },
    })
    setNewSocialPlatform('')
    setNewSocialUrl('')
  }

  const removeSocialLink = (id: string) => {
    onChange({
      ...data,
      contact: {
        ...data.contact,
        socialLinks: data.contact.socialLinks.filter((s) => s.id !== id),
      },
    })
  }

  return (
    <div className="divide-y divide-[#E2E8F0] border-b border-[#E2E8F0] text-[#111827]">
      {/* 1. Profile & Identity Section */}
      <div>
        <button
          onClick={() => handleSetOpenSection(openSection === 'profile' ? 'skills' : 'profile')}
          className="w-full h-12 px-4 flex items-center justify-between text-left hover:bg-[#F8FAFC] transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <User className="w-4 h-4 shrink-0 text-[#2563EB]" />
            <div>
              <span className="text-sm font-semibold block">
                Profile
              </span>
            </div>
          </div>
          {openSection === 'profile' ? (
            <ChevronUp className="w-4 h-4 text-[#475569]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#475569]" />
          )}
        </button>

        {openSection === 'profile' && (
          <div className="px-4 pt-1 pb-5 space-y-3.5">

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="text-[13px] font-medium text-[#475569] block mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={data.profile.fullName}
                  onChange={(e) => updateProfile('fullName', e.target.value)}
                  placeholder="e.g. Alex Morgan"
                  className={`w-full bg-white border rounded-xl px-3 py-2 text-base sm:text-sm text-[#111827] focus:outline-none ${
                    !data.profile.fullName.trim()
                      ? 'border-amber-500/40 focus:border-amber-400'
                      : 'border-[#B6C2D4] focus:border-[#2563EB]'
                  }`}
                />
                {!data.profile.fullName.trim() && (
                  <p className="text-[13px] text-[#92400E] mt-1">Enter your name.</p>
                )}
              </div>

              <div>
                <label className="text-[13px] font-medium text-[#475569] block mb-1">
                  Job title *
                </label>
                <input
                  type="text"
                  value={data.profile.title}
                  onChange={(e) => updateProfile('title', e.target.value)}
                  placeholder="e.g. Full-Stack & Systems Engineer"
                  className={`w-full bg-white border rounded-xl px-3 py-2 text-base sm:text-sm text-[#111827] focus:outline-none ${
                    !data.profile.title.trim()
                      ? 'border-amber-500/40 focus:border-amber-400'
                      : 'border-[#B6C2D4] focus:border-[#2563EB]'
                  }`}
                />
                {!data.profile.title.trim() && (
                  <p className="text-[13px] text-[#92400E] mt-1">Enter your job title.</p>
                )}
              </div>

              <div className="sm:col-span-2 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[13px] font-medium text-[#475569] block">
                    Photo
                  </label>
                  {data.profile.photoUrl && (
                    <button
                      type="button"
                      onClick={() => updateProfile('photoUrl', '')}
                      className="text-[13px] text-[#BE123C] hover:text-[#9F1239] flex items-center gap-1"
                    >
                      <X className="w-3 h-3" />
                      Remove
                    </button>
                  )}
                </div>

                <div className="flex items-start gap-3">
                  {data.profile.photoUrl && !isPhotoBroken ? (
                    <img
                      src={data.profile.photoUrl}
                      referrerPolicy="no-referrer"
                      onError={() => setBrokenPhoto(data.profile.photoUrl ?? null)}
                      alt="Avatar Preview"
                      className="w-14 h-14 rounded-xl object-cover border border-[#BFDBFE] shrink-0 shadow-md"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-xl bg-white border border-dashed border-[#BFDBFE] flex items-center justify-center text-[#475569] shrink-0">
                      <Camera className="w-5 h-5" />
                    </div>
                  )}

                  <PhotoOptions value={data.profile.photoUrl} onPick={handlePhoto} />
                </div>

                {isPhotoBroken && (
                  <p className="text-[13px] text-[#BE123C]">This photo does not open any more. Choose one of the options above.</p>
                )}
              </div>

              <div>
                <label className="text-[13px] font-medium text-[#475569] block mb-1">
                  City
                </label>
                <input
                  type="text"
                  value={data.profile.location || ''}
                  onChange={(e) => updateProfile('location', e.target.value)}
                  placeholder="Bangalore, India"
                  className="w-full bg-white border border-[#B6C2D4] rounded-xl px-3 py-2 text-base sm:text-sm text-[#111827] focus:border-[#2563EB] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[13px] font-medium text-[#475569] block mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  value={data.profile.email || ''}
                  onChange={(e) => updateProfile('email', e.target.value)}
                  placeholder="alex@example.com"
                  className={`w-full bg-white border rounded-xl px-3 py-2 text-base sm:text-sm text-[#111827] focus:outline-none ${
                    validation.emailError
                      ? 'border-red-500/70 focus:border-red-400'
                      : 'border-[#B6C2D4] focus:border-[#2563EB]'
                  }`}
                />
                {validation.emailError && (
                  <p className="text-[13px] text-[#BE123C] mt-1">{validation.emailError}</p>
                )}
              </div>

              <div>
                <label className="text-[13px] font-medium text-[#475569] block mb-1">
                  Your link name *
                </label>
                <input
                  type="text"
                  value={data.profile.slug}
                  onChange={(e) =>
                    updateProfile('slug', e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))
                  }
                  placeholder="alex-morgan"
                  className={`w-full bg-white border rounded-xl px-3 py-2 text-base sm:text-sm text-[#111827] focus:outline-none ${
                    validation.slugError
                      ? 'border-red-500/70 focus:border-red-400'
                      : 'border-[#B6C2D4] focus:border-[#2563EB]'
                  }`}
                />
                {validation.slugError && (
                  <p className="text-[13px] text-[#BE123C] mt-1">{validation.slugError}</p>
                )}
              </div>
            </div>

            {/* Links Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
              <div>
                <label className="text-[13px] font-medium text-[#475569] block mb-1">
                  GitHub
                </label>
                <input
                  type="url"
                  value={data.profile.githubUrl || ''}
                  onChange={(e) => updateProfile('githubUrl', e.target.value)}
                  onBlur={(e) => updateProfile('githubUrl', tidyUrl(e.target.value))}
                  placeholder="https://github.com/username"
                  className={`w-full bg-white border rounded-xl px-3 py-2 text-base sm:text-sm text-[#111827] focus:outline-none ${
                    validation.githubError
                      ? 'border-red-500/70 focus:border-red-400'
                      : 'border-[#B6C2D4] focus:border-[#2563EB]'
                  }`}
                />
                {validation.githubError && (
                  <p className="text-[13px] text-[#BE123C] mt-1">{validation.githubError}</p>
                )}
              </div>

              <div>
                <label className="text-[13px] font-medium text-[#475569] block mb-1">
                  LinkedIn
                </label>
                <input
                  type="url"
                  value={data.profile.linkedinUrl || ''}
                  onChange={(e) => updateProfile('linkedinUrl', e.target.value)}
                  onBlur={(e) => updateProfile('linkedinUrl', tidyUrl(e.target.value))}
                  placeholder="https://linkedin.com/in/username"
                  className={`w-full bg-white border rounded-xl px-3 py-2 text-base sm:text-sm text-[#111827] focus:outline-none ${
                    validation.linkedinError
                      ? 'border-red-500/70 focus:border-red-400'
                      : 'border-[#B6C2D4] focus:border-[#2563EB]'
                  }`}
                />
                {validation.linkedinError && (
                  <p className="text-[13px] text-[#BE123C] mt-1">{validation.linkedinError}</p>
                )}
              </div>

              <div>
                <label className="text-[13px] font-medium text-[#475569] block mb-1">
                  Website
                </label>
                <input
                  type="url"
                  value={data.profile.portfolioUrl || ''}
                  onChange={(e) => updateProfile('portfolioUrl', e.target.value)}
                  onBlur={(e) => updateProfile('portfolioUrl', tidyUrl(e.target.value))}
                  placeholder="https://alexmorgan.dev"
                  className={`w-full bg-white border rounded-xl px-3 py-2 text-base sm:text-sm text-[#111827] focus:outline-none ${
                    validation.portfolioUrlError
                      ? 'border-red-500/70 focus:border-red-400'
                      : 'border-[#B6C2D4] focus:border-[#2563EB]'
                  }`}
                />
                {validation.portfolioUrlError && (
                  <p className="text-[13px] text-[#BE123C] mt-1">{validation.portfolioUrlError}</p>
                )}
              </div>

              <div>
                <label className="text-[13px] font-medium text-[#475569] block mb-1">
                  X (Twitter)
                </label>
                <input
                  type="url"
                  value={data.profile.twitterUrl || ''}
                  onChange={(e) => updateProfile('twitterUrl', e.target.value)}
                  onBlur={(e) => updateProfile('twitterUrl', tidyUrl(e.target.value))}
                  placeholder="https://x.com/username"
                  className={`w-full bg-white border rounded-xl px-3 py-2 text-base sm:text-sm text-[#111827] focus:outline-none ${
                    validation.twitterUrlError
                      ? 'border-red-500/70 focus:border-red-400'
                      : 'border-[#B6C2D4] focus:border-[#2563EB]'
                  }`}
                />
                {validation.twitterUrlError && (
                  <p className="text-[13px] text-[#BE123C] mt-1">{validation.twitterUrlError}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="text-[13px] font-medium text-[#475569] block mb-1">
                  Resume link (optional)
                </label>
                <input
                  type="url"
                  value={data.profile.resumeUrl || ''}
                  onChange={(e) => updateProfile('resumeUrl', e.target.value)}
                  onBlur={(e) => updateProfile('resumeUrl', tidyUrl(e.target.value))}
                  placeholder="https://example.com/resume.pdf"
                  className={`w-full bg-white border rounded-xl px-3 py-2 text-base sm:text-sm text-[#111827] focus:outline-none ${
                    validation.resumeUrlError
                      ? 'border-red-500/70 focus:border-red-400'
                      : 'border-[#B6C2D4] focus:border-[#2563EB]'
                  }`}
                />
                {validation.resumeUrlError && (
                  <p className="text-[13px] text-[#BE123C] mt-1">{validation.resumeUrlError}</p>
                )}
              </div>
            </div>

            {/* Bios */}
            <div className="space-y-3 pt-2">
              <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-blue-50/60 border border-blue-200/80">
                <span className="text-[13px] font-semibold text-blue-900 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                  Gemini AI Bio Writer:
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setGeminiModal({
                        isOpen: true,
                        action: 'generate_intro',
                        title: 'Generate Professional Bio & Introduction',
                        originalText:
                          data.profile.aboutMe ||
                          data.profile.shortBio ||
                          `${data.profile.fullName || 'Developer'} specializing in engineering solutions.`,
                        context: { role: data.profile.title },
                        onAccept: (improved) => updateProfile('aboutMe', improved),
                      })
                    }
                    className="px-2.5 py-1 text-[13px] font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 shadow-xs flex items-center gap-1 cursor-pointer"
                  >
                    <Sparkles className="w-3 h-3" />
                    Draft Intro
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setGeminiModal({
                        isOpen: true,
                        action: 'fix_grammar',
                        title: 'Polish Elevator Pitch',
                        originalText: data.profile.shortBio || data.profile.aboutMe,
                        context: { role: data.profile.title },
                        onAccept: (improved) => updateProfile('shortBio', improved),
                      })
                    }
                    className="px-2.5 py-1 text-[13px] font-medium rounded-lg bg-white border border-neutral-300 text-neutral-700 hover:bg-neutral-50 transition cursor-pointer"
                  >
                    Polish Pitch
                  </button>
                </div>
              </div>

              <div>
                <label className="text-[13px] font-medium text-[#475569] block mb-1">
                  Short Hero Elevator Pitch (1-2 sentences)
                </label>
                <textarea
                  rows={2}
                  value={data.profile.shortBio}
                  onChange={(e) => updateProfile('shortBio', e.target.value)}
                  placeholder="B.Tech CSE student passionate about distributed architectures and low-latency APIs..."
                  className="w-full bg-white border border-[#B6C2D4] rounded-xl px-3 py-2 text-base sm:text-sm text-[#111827] focus:border-[#2563EB] focus:outline-none resize-y leading-relaxed"
                />
              </div>

              <div>
                <label className="text-[13px] font-medium text-[#475569] block mb-1">
                  Detailed About Me Description
                </label>
                <textarea
                  rows={4}
                  value={data.profile.aboutMe}
                  onChange={(e) => updateProfile('aboutMe', e.target.value)}
                  placeholder="Share your engineering background, favorite tools, architectural interests, and recent projects..."
                  className="w-full bg-white border border-[#B6C2D4] rounded-xl px-3 py-2 text-base sm:text-sm text-[#111827] focus:border-[#2563EB] focus:outline-none resize-y leading-relaxed"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 2. Technical Skills Section */}
      <div>
        <button
          onClick={() => handleSetOpenSection(openSection === 'skills' ? 'projects' : 'skills')}
          className="w-full h-12 px-4 flex items-center justify-between text-left hover:bg-[#F8FAFC] transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <Code2 className="w-4 h-4 shrink-0 text-[#2563EB]" />
            <div>
              <span className="text-sm font-semibold block">
                Skills
              </span>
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
            {/* Languages */}
            <div className="space-y-2">
              <label className="text-[13px] font-medium text-[#475569] block">
                Programming Languages
              </label>
              <div className="flex flex-wrap gap-1.5 empty:hidden">
                {data.skills.languages.map((t, idx) => (
                  <span
                    key={t}
                    className="group inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-[#EFF6FF] text-[13px] text-[#111827] border border-[#E2E8F0]"
                  >
                    {idx > 0 && (
                      <button
                        type="button"
                        onClick={() => moveTag('languages', idx, 'left')}
                        className="hidden group-hover:inline group-focus-within:inline text-[#475569] hover:text-[#111827] cursor-pointer text-[10px]"
                        title="Move tag left"
                        aria-label={`Move ${t} left`}
                      >
                        ◀
                      </button>
                    )}
                    <span>{t}</span>
                    {idx < data.skills.languages.length - 1 && (
                      <button
                        type="button"
                        onClick={() => moveTag('languages', idx, 'right')}
                        className="hidden group-hover:inline group-focus-within:inline text-[#475569] hover:text-[#111827] cursor-pointer text-[10px]"
                        title="Move tag right"
                        aria-label={`Move ${t} right`}
                      >
                        ▶
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => removeTag('languages', t)}
                      className="text-[#475569] hover:text-[#BE123C] cursor-pointer ml-0.5"
                      title="Remove skill"
                      aria-label={`Remove ${t}`}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newLang}
                  onChange={(e) => setNewLang(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      addTag('languages', newLang, () => setNewLang(''))
                    }
                  }}
                  placeholder="e.g. TypeScript, Python, Go..."
                  className="flex-1 bg-white border border-[#B6C2D4] rounded-xl px-3 py-1.5 text-[13px] text-[#111827] focus:border-[#2563EB] focus:outline-none"
                />
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => addTag('languages', newLang, () => setNewLang(''))}
                  className="text-[13px] border-[#E2E8F0] text-[#111827]"
                >
                  Add
                </Button>
              </div>
            </div>

            {/* Frameworks */}
            <div className="space-y-2 pt-2 border-t border-[#E2E8F0]">
              <label className="text-[13px] font-medium text-[#475569] block">
                Frameworks & Libraries
              </label>
              <div className="flex flex-wrap gap-1.5 empty:hidden">
                {data.skills.frameworks.map((t, idx) => (
                  <span
                    key={t}
                    className="group inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-[#EFF6FF] text-[13px] text-[#111827] border border-[#E2E8F0]"
                  >
                    {idx > 0 && (
                      <button
                        type="button"
                        onClick={() => moveTag('frameworks', idx, 'left')}
                        className="hidden group-hover:inline group-focus-within:inline text-[#475569] hover:text-[#111827] cursor-pointer text-[10px]"
                        title="Move tag left"
                        aria-label={`Move ${t} left`}
                      >
                        ◀
                      </button>
                    )}
                    <span>{t}</span>
                    {idx < data.skills.frameworks.length - 1 && (
                      <button
                        type="button"
                        onClick={() => moveTag('frameworks', idx, 'right')}
                        className="hidden group-hover:inline group-focus-within:inline text-[#475569] hover:text-[#111827] cursor-pointer text-[10px]"
                        title="Move tag right"
                        aria-label={`Move ${t} right`}
                      >
                        ▶
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => removeTag('frameworks', t)}
                      className="text-[#475569] hover:text-[#BE123C] cursor-pointer ml-0.5"
                      title="Remove skill"
                      aria-label={`Remove ${t}`}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newFramework}
                  onChange={(e) => setNewFramework(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      addTag('frameworks', newFramework, () => setNewFramework(''))
                    }
                  }}
                  placeholder="e.g. React, Next.js, FastAPI..."
                  className="flex-1 bg-white border border-[#B6C2D4] rounded-xl px-3 py-1.5 text-[13px] text-[#111827] focus:border-[#2563EB] focus:outline-none"
                />
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => addTag('frameworks', newFramework, () => setNewFramework(''))}
                  className="text-[13px] border-[#E2E8F0] text-[#111827]"
                >
                  Add
                </Button>
              </div>
            </div>

            {/* Tools */}
            <div className="space-y-2 pt-2 border-t border-[#E2E8F0]">
              <label className="text-[13px] font-medium text-[#475569] block">
                Tools & Platforms
              </label>
              <div className="flex flex-wrap gap-1.5 empty:hidden">
                {data.skills.tools.map((t, idx) => (
                  <span
                    key={t}
                    className="group inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-[#EFF6FF] text-[13px] text-[#111827] border border-[#E2E8F0]"
                  >
                    {idx > 0 && (
                      <button
                        type="button"
                        onClick={() => moveTag('tools', idx, 'left')}
                        className="hidden group-hover:inline group-focus-within:inline text-[#475569] hover:text-[#111827] cursor-pointer text-[10px]"
                        title="Move tag left"
                        aria-label={`Move ${t} left`}
                      >
                        ◀
                      </button>
                    )}
                    <span>{t}</span>
                    {idx < data.skills.tools.length - 1 && (
                      <button
                        type="button"
                        onClick={() => moveTag('tools', idx, 'right')}
                        className="hidden group-hover:inline group-focus-within:inline text-[#475569] hover:text-[#111827] cursor-pointer text-[10px]"
                        title="Move tag right"
                        aria-label={`Move ${t} right`}
                      >
                        ▶
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => removeTag('tools', t)}
                      className="text-[#475569] hover:text-[#BE123C] cursor-pointer ml-0.5"
                      title="Remove skill"
                      aria-label={`Remove ${t}`}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newTool}
                  onChange={(e) => setNewTool(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      addTag('tools', newTool, () => setNewTool(''))
                    }
                  }}
                  placeholder="e.g. Docker, PostgreSQL, Git, Redis..."
                  className="flex-1 bg-white border border-[#B6C2D4] rounded-xl px-3 py-1.5 text-[13px] text-[#111827] focus:border-[#2563EB] focus:outline-none"
                />
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => addTag('tools', newTool, () => setNewTool(''))}
                  className="text-[13px] border-[#E2E8F0] text-[#111827]"
                >
                  Add
                </Button>
              </div>
            </div>

            {/* Core Competencies */}
            <div className="space-y-2 pt-2 border-t border-[#E2E8F0]">
              <label className="text-[13px] font-medium text-[#475569] block">
                Core Concepts & Other Competencies
              </label>
              <div className="flex flex-wrap gap-1.5 empty:hidden">
                {data.skills.otherSkills.map((t, idx) => (
                  <span
                    key={t}
                    className="group inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-[#EFF6FF] text-[13px] text-[#111827] border border-[#E2E8F0]"
                  >
                    {idx > 0 && (
                      <button
                        type="button"
                        onClick={() => moveTag('otherSkills', idx, 'left')}
                        className="hidden group-hover:inline group-focus-within:inline text-[#475569] hover:text-[#111827] cursor-pointer text-[10px]"
                        title="Move tag left"
                        aria-label={`Move ${t} left`}
                      >
                        ◀
                      </button>
                    )}
                    <span>{t}</span>
                    {idx < data.skills.otherSkills.length - 1 && (
                      <button
                        type="button"
                        onClick={() => moveTag('otherSkills', idx, 'right')}
                        className="hidden group-hover:inline group-focus-within:inline text-[#475569] hover:text-[#111827] cursor-pointer text-[10px]"
                        title="Move tag right"
                        aria-label={`Move ${t} right`}
                      >
                        ▶
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => removeTag('otherSkills', t)}
                      className="text-[#475569] hover:text-[#BE123C] cursor-pointer ml-0.5"
                      title="Remove skill"
                      aria-label={`Remove ${t}`}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newOther}
                  onChange={(e) => setNewOther(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      addTag('otherSkills', newOther, () => setNewOther(''))
                    }
                  }}
                  placeholder="e.g. Distributed Systems, System Architecture..."
                  className="flex-1 bg-white border border-[#B6C2D4] rounded-xl px-3 py-1.5 text-[13px] text-[#111827] focus:border-[#2563EB] focus:outline-none"
                />
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => addTag('otherSkills', newOther, () => setNewOther(''))}
                  className="text-[13px] border-[#E2E8F0] text-[#111827]"
                >
                  Add
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 3. Projects */}
      <div>
        <button
          onClick={() => handleSetOpenSection(openSection === 'projects' ? 'experience' : 'projects')}
          className="w-full h-12 px-4 flex items-center justify-between text-left hover:bg-[#F8FAFC] transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <FolderGit2 className="w-4 h-4 shrink-0 text-[#2563EB]" />
            <div>
              <span className="text-sm font-semibold block">
                Projects
              </span>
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
              <div className="text-center py-6 px-4 rounded-xl bg-[#F8FAFC] border border-dashed border-[#E2E8F0] space-y-2">
                <p className="text-[13px] text-[#475569]">No engineering projects added yet.</p>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={addProject}
                  leftIcon={<Plus className="w-3.5 h-3.5" />}
                  className="text-[13px] border-[#E2E8F0] text-[#111827]"
                >
                  Add First Project
                </Button>
              </div>
            ) : (
              data.projects.map((proj, idx) => (
                <div
                  key={proj.id}
                  className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13px] text-[#2563EB]">
                      Project #{idx + 1}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveProject(idx, 'up')}
                        disabled={idx === 0}
                        className="p-1 text-[#475569] hover:text-[#111827] disabled:opacity-30 cursor-pointer"
                        title="Move Up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveProject(idx, 'down')}
                        disabled={idx === data.projects.length - 1}
                        className="p-1 text-[#475569] hover:text-[#111827] disabled:opacity-30 cursor-pointer"
                        title="Move Down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeProject(proj.id)}
                        className="p-1 text-[#BE123C] hover:text-[#9F1239] ml-1 cursor-pointer"
                        title="Delete project"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[13px] font-medium text-[#475569] block mb-1">
                        Project Title *
                      </label>
                      <input
                        type="text"
                        value={proj.title}
                        onChange={(e) => updateProject(proj.id, { title: e.target.value })}
                        placeholder="Project Name"
                        className={`w-full bg-white border rounded-lg px-2.5 py-1.5 text-[13px] text-[#111827] focus:outline-none ${
                          !proj.title.trim()
                            ? 'border-amber-500/40 focus:border-amber-400'
                            : 'border-[#B6C2D4] focus:border-[#2563EB]'
                        }`}
                      />
                      {!proj.title.trim() && (
                        <p className="text-[13px] text-[#92400E] mt-1">Project title is recommended.</p>
                      )}
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-[13px] font-medium text-[#475569]">
                          Technologies (comma separated)
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            setGeminiModal({
                              isOpen: true,
                              action: 'suggest_skills',
                              title: `Suggest Tech Stack (${proj.title || 'Project'})`,
                              originalText: `${proj.title}: ${proj.description}`,
                              context: { technologies: proj.technologies },
                              onAccept: (improved) => {
                                const suggested = improved.split(',').map((s) => s.trim()).filter(Boolean)
                                const merged = Array.from(new Set([...proj.technologies, ...suggested]))
                                updateProject(proj.id, { technologies: merged })
                              },
                            })
                          }
                          className="text-[13px] font-semibold text-blue-600 hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <Sparkles className="w-3 h-3" />
                          Suggest Tech
                        </button>
                      </div>
                      <input
                        type="text"
                        value={proj.technologies.join(', ')}
                        onChange={(e) =>
                          updateProject(proj.id, {
                            technologies: e.target.value.split(',').map((t) => t.trim()).filter(Boolean),
                          })
                        }
                        placeholder="React, TypeScript, Docker..."
                        className="w-full bg-white border border-[#E2E8F0] rounded-lg px-2.5 py-1.5 text-[13px] text-[#111827] focus:border-[#2563EB] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[13px] font-medium text-[#475569]">
                        Project Description
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setGeminiModal({
                            isOpen: true,
                            action: 'improve_project',
                            title: `Polish Project (${proj.title || 'Project'})`,
                            originalText: proj.description || `${proj.title} application with modern architecture`,
                            context: { technologies: proj.technologies },
                            onAccept: (improved) => updateProject(proj.id, { description: improved }),
                          })
                        }
                        className="text-[13px] font-semibold text-blue-600 hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <Sparkles className="w-3 h-3" />
                        AI Polish Description
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      value={proj.description}
                      onChange={(e) => updateProject(proj.id, { description: e.target.value })}
                      placeholder="Explain architecture, key features, and engineering outcomes..."
                      className="w-full bg-white border border-[#E2E8F0] rounded-lg px-2.5 py-1.5 text-[13px] text-[#111827] focus:border-[#2563EB] focus:outline-none leading-relaxed"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[13px] font-medium text-[#475569] block mb-1">
                        GitHub Repo URL
                      </label>
                      <input
                        type="url"
                        value={proj.githubUrl || ''}
                        onChange={(e) => updateProject(proj.id, { githubUrl: e.target.value })}
                        onBlur={(e) => updateProject(proj.id, { githubUrl: tidyUrl(e.target.value) })}
                        placeholder="https://github.com/..."
                        className={`w-full bg-white border rounded-lg px-2.5 py-1.5 text-[13px] text-[#111827] focus:outline-none ${
                          validation.projectGithubErrors?.[proj.id]
                            ? 'border-red-500/70 focus:border-red-400'
                            : 'border-[#B6C2D4] focus:border-[#2563EB]'
                        }`}
                      />
                      {validation.projectGithubErrors?.[proj.id] && (
                        <p className="text-[13px] text-[#BE123C] mt-1">
                          {validation.projectGithubErrors[proj.id]}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="text-[13px] font-medium text-[#475569] block mb-1">
                        Live Demo / Production URL
                      </label>
                      <input
                        type="url"
                        value={proj.liveUrl || ''}
                        onChange={(e) => updateProject(proj.id, { liveUrl: e.target.value })}
                        onBlur={(e) => updateProject(proj.id, { liveUrl: tidyUrl(e.target.value) })}
                        placeholder="https://..."
                        className={`w-full bg-white border rounded-lg px-2.5 py-1.5 text-[13px] text-[#111827] focus:outline-none ${
                          validation.liveUrlErrors[proj.id]
                            ? 'border-red-500/70 focus:border-red-400'
                            : 'border-[#B6C2D4] focus:border-[#2563EB]'
                        }`}
                      />
                      {validation.liveUrlErrors[proj.id] && (
                        <p className="text-[13px] text-[#BE123C] mt-1">
                          {validation.liveUrlErrors[proj.id]}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="text-[13px] font-medium text-[#475569] block">
                          Project picture
                        </label>
                        {proj.imageUrl && (
                          <button
                            type="button"
                            onClick={() => updateProject(proj.id, { imageUrl: '' })}
                            className="text-[13px] text-[#BE123C] hover:text-[#9F1239] flex items-center gap-0.5"
                          >
                            <X className="w-3 h-3" />
                            Remove
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {proj.imageUrl && (
                          <img
                            src={proj.imageUrl}
                            alt={proj.title}
                            className="w-8 h-8 rounded-lg object-cover border border-[#BFDBFE] shrink-0"
                          />
                        )}
                        <label className="cursor-pointer px-2.5 py-1 rounded-lg bg-white hover:bg-[#EEF3FB] border border-[#E2E8F0] text-[13px] text-[#111827] font-medium flex items-center gap-1 transition-colors shrink-0">
                          <Upload className="w-3 h-3 text-[#2563EB]" />
                          <span>{projectUploadingId === proj.id ? 'Adding...' : 'Upload'}</span>
                          <input
                            type="file"
                            accept={PICTURE_TYPES}
                            onChange={(e) => handleProjectImageFile(proj.id, e)}
                            disabled={projectUploadingId === proj.id}
                            className="hidden"
                          />
                        </label>

                        {!isUploadedPicture(proj.imageUrl) && <input
                          type="url"
                          value={proj.imageUrl || ''}
                          onChange={(e) => updateProject(proj.id, { imageUrl: e.target.value })}
                          onBlur={(e) => updateProject(proj.id, { imageUrl: tidyUrl(e.target.value) })}
                          placeholder="or paste URL"
                          className={`flex-1 bg-white border rounded-lg px-2 py-1 text-[13px] text-[#111827] focus:outline-none ${
                            validation.projectImageErrors?.[proj.id]
                              ? 'border-red-500/70 focus:border-red-400'
                              : 'border-[#B6C2D4] focus:border-[#2563EB]'
                          }`}
                        />}
                      </div>

                      {projectUploadError?.id === proj.id && (
                        <p className="text-[13px] text-[#BE123C]">{projectUploadError.message}</p>
                      )}
                      {validation.projectImageErrors?.[proj.id] && (
                        <p className="text-[13px] text-[#BE123C] mt-1">
                          {validation.projectImageErrors[proj.id]}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}

            {data.projects.length > 0 && (
              <Button
                size="sm"
                variant="outline"
                onClick={addProject}
                leftIcon={<Plus className="w-3.5 h-3.5" />}
                className="w-full text-[13px] border-[#E2E8F0] text-[#111827]"
              >
                Add Another Project
              </Button>
            )}
          </div>
        )}
      </div>

      {/* 4. Experience & Roles Section */}
      <div>
        <button
          onClick={() => handleSetOpenSection(openSection === 'experience' ? 'education' : 'experience')}
          className="w-full h-12 px-4 flex items-center justify-between text-left hover:bg-[#F8FAFC] transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <Briefcase className="w-4 h-4 shrink-0 text-[#2563EB]" />
            <div>
              <span className="text-sm font-semibold block">
                Experience
              </span>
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
              <div className="text-center py-6 px-4 rounded-xl bg-[#F8FAFC] border border-dashed border-[#E2E8F0] space-y-2">
                <p className="text-[13px] text-[#475569]">No work experience entries added yet.</p>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={addExperience}
                  leftIcon={<Plus className="w-3.5 h-3.5" />}
                  className="text-[13px] border-[#E2E8F0] text-[#111827]"
                >
                  Add First Experience
                </Button>
              </div>
            ) : (
              data.experience.map((exp, idx) => (
                <div
                  key={exp.id}
                  className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[13px] text-[#2563EB]">
                      Experience #{idx + 1}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveExperience(idx, 'up')}
                        disabled={idx === 0}
                        className="p-1 text-[#475569] hover:text-[#111827] disabled:opacity-30 cursor-pointer"
                        title="Move Up"
                        aria-label="Move experience up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveExperience(idx, 'down')}
                        disabled={idx === data.experience.length - 1}
                        className="p-1 text-[#475569] hover:text-[#111827] disabled:opacity-30 cursor-pointer"
                        title="Move Down"
                        aria-label="Move experience down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeExperience(exp.id)}
                        className="p-1 text-[#BE123C] hover:text-[#9F1239] ml-1 cursor-pointer"
                        title="Remove experience"
                        aria-label="Remove experience"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[13px] font-medium text-[#475569] block mb-1">
                        Organization / Company *
                      </label>
                      <input
                        type="text"
                        value={exp.organization}
                        onChange={(e) => updateExperience(exp.id, { organization: e.target.value })}
                        placeholder="Company Name"
                        className="w-full bg-white border border-[#E2E8F0] rounded-lg px-2.5 py-1.5 text-[13px] text-[#111827] focus:border-[#2563EB] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-[13px] font-medium text-[#475569] block mb-1">
                        Role / Title *
                      </label>
                      <input
                        type="text"
                        value={exp.role}
                        onChange={(e) => updateExperience(exp.id, { role: e.target.value })}
                        placeholder="e.g. Software Engineering Intern"
                        className="w-full bg-white border border-[#E2E8F0] rounded-lg px-2.5 py-1.5 text-[13px] text-[#111827] focus:border-[#2563EB] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-[13px] font-medium text-[#475569] block mb-1">
                        Start Date
                      </label>
                      <input
                        type="text"
                        value={exp.startDate}
                        onChange={(e) => updateExperience(exp.id, { startDate: e.target.value })}
                        placeholder="e.g. Jun 2024"
                        className="w-full bg-white border border-[#E2E8F0] rounded-lg px-2.5 py-1.5 text-[13px] text-[#111827] focus:border-[#2563EB] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-[13px] font-medium text-[#475569] block mb-1">
                        End Date
                      </label>
                      <input
                        type="text"
                        value={exp.endDate}
                        onChange={(e) => updateExperience(exp.id, { endDate: e.target.value })}
                        placeholder="e.g. Present"
                        className="w-full bg-white border border-[#E2E8F0] rounded-lg px-2.5 py-1.5 text-[13px] text-[#111827] focus:border-[#2563EB] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[13px] font-medium text-[#475569] block mb-1">
                      Role Description & Outcomes
                    </label>
                    <textarea
                      rows={2}
                      value={exp.description}
                      onChange={(e) => updateExperience(exp.id, { description: e.target.value })}
                      placeholder="Key achievements, technologies used, and business/technical impacts..."
                      className="w-full bg-white border border-[#E2E8F0] rounded-lg px-2.5 py-1.5 text-[13px] text-[#111827] focus:border-[#2563EB] focus:outline-none leading-relaxed"
                    />
                  </div>
                </div>
              ))
            )}

            {data.experience.length > 0 && (
              <Button
                size="sm"
                variant="outline"
                onClick={addExperience}
                leftIcon={<Plus className="w-3.5 h-3.5" />}
                className="w-full text-[13px] border-[#E2E8F0] text-[#111827]"
              >
                Add Another Experience
              </Button>
            )}
          </div>
        )}
      </div>

      {/* 5. Education Section */}
      <div>
        <button
          onClick={() => handleSetOpenSection(openSection === 'education' ? 'achievements' : 'education')}
          className="w-full h-12 px-4 flex items-center justify-between text-left hover:bg-[#F8FAFC] transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <GraduationCap className="w-4 h-4 shrink-0 text-[#2563EB]" />
            <div>
              <span className="text-sm font-semibold block">
                Education
              </span>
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
              <div className="text-center py-6 px-4 rounded-xl bg-[#F8FAFC] border border-dashed border-[#E2E8F0] space-y-2">
                <p className="text-[13px] text-[#475569]">No education records added yet.</p>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={addEducation}
                  leftIcon={<Plus className="w-3.5 h-3.5" />}
                  className="text-[13px] border-[#E2E8F0] text-[#111827]"
                >
                  Add First Degree
                </Button>
              </div>
            ) : (
              data.education.map((edu, idx) => (
                <div
                  key={edu.id}
                  className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[13px] text-[#2563EB]">
                      Education #{idx + 1}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveEducation(idx, 'up')}
                        disabled={idx === 0}
                        className="p-1 text-[#475569] hover:text-[#111827] disabled:opacity-30 cursor-pointer"
                        title="Move Up"
                        aria-label="Move education up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveEducation(idx, 'down')}
                        disabled={idx === data.education.length - 1}
                        className="p-1 text-[#475569] hover:text-[#111827] disabled:opacity-30 cursor-pointer"
                        title="Move Down"
                        aria-label="Move education down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeEducation(edu.id)}
                        className="p-1 text-[#BE123C] hover:text-[#9F1239] ml-1 cursor-pointer"
                        title="Remove entry"
                        aria-label="Remove education entry"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[13px] font-medium text-[#475569] block mb-1">
                        Institution / University *
                      </label>
                      <input
                        type="text"
                        value={edu.institution}
                        onChange={(e) => updateEducation(edu.id, { institution: e.target.value })}
                        placeholder="University Name"
                        className="w-full bg-white border border-[#E2E8F0] rounded-lg px-2.5 py-1.5 text-[13px] text-[#111827] focus:border-[#2563EB] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-[13px] font-medium text-[#475569] block mb-1">
                        Degree *
                      </label>
                      <input
                        type="text"
                        value={edu.degree}
                        onChange={(e) => updateEducation(edu.id, { degree: e.target.value })}
                        placeholder="Bachelor of Technology"
                        className="w-full bg-white border border-[#E2E8F0] rounded-lg px-2.5 py-1.5 text-[13px] text-[#111827] focus:border-[#2563EB] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-[13px] font-medium text-[#475569] block mb-1">
                        Specialization / Branch
                      </label>
                      <input
                        type="text"
                        value={edu.specialization}
                        onChange={(e) => updateEducation(edu.id, { specialization: e.target.value })}
                        placeholder="Computer Science & Engineering"
                        className="w-full bg-white border border-[#E2E8F0] rounded-lg px-2.5 py-1.5 text-[13px] text-[#111827] focus:border-[#2563EB] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-[13px] font-medium text-[#475569] block mb-1">
                        Grade / CGPA (optional)
                      </label>
                      <input
                        type="text"
                        value={edu.grade || ''}
                        onChange={(e) => updateEducation(edu.id, { grade: e.target.value })}
                        placeholder="e.g. 8.9 / 10 CGPA"
                        className="w-full bg-white border border-[#E2E8F0] rounded-lg px-2.5 py-1.5 text-[13px] text-[#111827] focus:border-[#2563EB] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-[13px] font-medium text-[#475569] block mb-1">
                        Start Year
                      </label>
                      <input
                        type="text"
                        value={edu.startDate}
                        onChange={(e) => updateEducation(edu.id, { startDate: e.target.value })}
                        placeholder="2022"
                        className="w-full bg-white border border-[#E2E8F0] rounded-lg px-2.5 py-1.5 text-[13px] text-[#111827] focus:border-[#2563EB] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-[13px] font-medium text-[#475569] block mb-1">
                        End Year
                      </label>
                      <input
                        type="text"
                        value={edu.endDate}
                        onChange={(e) => updateEducation(edu.id, { endDate: e.target.value })}
                        placeholder="2026"
                        className="w-full bg-white border border-[#E2E8F0] rounded-lg px-2.5 py-1.5 text-[13px] text-[#111827] focus:border-[#2563EB] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              ))
            )}

            {data.education.length > 0 && (
              <Button
                size="sm"
                variant="outline"
                onClick={addEducation}
                leftIcon={<Plus className="w-3.5 h-3.5" />}
                className="w-full text-[13px] border-[#E2E8F0] text-[#111827]"
              >
                Add Another Education
              </Button>
            )}
          </div>
        )}
      </div>

      {/* 6. Achievements & Certifications */}
      <div>
        <button
          onClick={() => handleSetOpenSection(openSection === 'achievements' ? 'contact' : 'achievements')}
          className="w-full h-12 px-4 flex items-center justify-between text-left hover:bg-[#F8FAFC] transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <Award className="w-4 h-4 shrink-0 text-[#2563EB]" />
            <div>
              <span className="text-sm font-semibold block">
                Achievements & Certifications
              </span>
            </div>
          </div>
          {openSection === 'achievements' ? (
            <ChevronUp className="w-4 h-4 text-[#475569]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#475569]" />
          )}
        </button>

        {openSection === 'achievements' && (
          <div className="p-4 sm:p-5 border-t border-[#E2E8F0] bg-white space-y-5">
            {/* Achievements */}
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-[13px] font-semibold text-[#111827]">Honors & Achievements</span>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={addAchievement}
                  leftIcon={<Plus className="w-3.5 h-3.5" />}
                  className="text-[13px] border-[#E2E8F0] text-[#111827]"
                >
                  Add Achievement
                </Button>
              </div>

              {data.achievements.length === 0 ? (
                <p className="text-[13px] text-[#475569] italic">No achievements added yet.</p>
              ) : (
                data.achievements.map((ach, idx) => (
                  <div
                    key={ach.id}
                    className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2"
                  >
                    <div className="flex justify-between items-center gap-2">
                      <input
                        type="text"
                        value={ach.title}
                        onChange={(e) => updateAchievement(ach.id, { title: e.target.value })}
                        placeholder="Achievement Title (e.g. Hackathon Finalist)"
                        className="flex-1 bg-white border border-[#E2E8F0] rounded-lg px-2.5 py-1 text-[13px] text-[#111827] focus:border-[#2563EB] focus:outline-none"
                      />
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => moveAchievement(idx, 'up')}
                          disabled={idx === 0}
                          className="p-1 text-[#475569] hover:text-[#111827] disabled:opacity-30 cursor-pointer"
                          title="Move Up"
                          aria-label="Move achievement up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveAchievement(idx, 'down')}
                          disabled={idx === data.achievements.length - 1}
                          className="p-1 text-[#475569] hover:text-[#111827] disabled:opacity-30 cursor-pointer"
                          title="Move Down"
                          aria-label="Move achievement down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeAchievement(ach.id)}
                          className="p-1 text-[#BE123C] hover:text-[#9F1239] ml-1 cursor-pointer"
                          title="Remove achievement"
                          aria-label="Remove achievement"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <input
                      type="text"
                      value={ach.description}
                      onChange={(e) => updateAchievement(ach.id, { description: e.target.value })}
                      placeholder="Short description or outcome..."
                      className="w-full bg-white border border-[#E2E8F0] rounded-lg px-2.5 py-1 text-[13px] text-[#111827] focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>
                ))
              )}
            </div>

            {/* Certifications */}
            <div className="space-y-3 pt-4 border-t border-[#E2E8F0]">
              <div className="flex justify-between items-center">
                <span className="text-[13px] font-semibold text-[#111827]">Certifications & Credentials</span>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={addCertification}
                  leftIcon={<Plus className="w-3.5 h-3.5" />}
                  className="text-[13px] border-[#E2E8F0] text-[#111827]"
                >
                  Add Certification
                </Button>
              </div>

              {data.certifications.length === 0 ? (
                <p className="text-[13px] text-[#475569] italic">No certifications added yet.</p>
              ) : (
                data.certifications.map((cert, idx) => (
                  <div
                    key={cert.id}
                    className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2"
                  >
                    <div className="flex justify-between items-center gap-2">
                      <input
                        type="text"
                        value={cert.name}
                        onChange={(e) => updateCertification(cert.id, { name: e.target.value })}
                        placeholder="Certification Name (e.g. AWS Cloud Practitioner)"
                        className="flex-1 bg-white border border-[#E2E8F0] rounded-lg px-2.5 py-1 text-[13px] text-[#111827] focus:border-[#2563EB] focus:outline-none"
                      />
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => moveCertification(idx, 'up')}
                          disabled={idx === 0}
                          className="p-1 text-[#475569] hover:text-[#111827] disabled:opacity-30 cursor-pointer"
                          title="Move Up"
                          aria-label="Move certification up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveCertification(idx, 'down')}
                          disabled={idx === data.certifications.length - 1}
                          className="p-1 text-[#475569] hover:text-[#111827] disabled:opacity-30 cursor-pointer"
                          title="Move Down"
                          aria-label="Move certification down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeCertification(cert.id)}
                          className="p-1 text-[#BE123C] hover:text-[#9F1239] ml-1 cursor-pointer"
                          title="Remove certification"
                          aria-label="Remove certification"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={cert.issuer}
                        onChange={(e) => updateCertification(cert.id, { issuer: e.target.value })}
                        placeholder="Issuer (e.g. AWS, Meta)"
                        className="w-full bg-white border border-[#E2E8F0] rounded-lg px-2.5 py-1 text-[13px] text-[#111827] focus:border-[#2563EB] focus:outline-none"
                      />
                      <input
                        type="text"
                        value={cert.issueDate || ''}
                        onChange={(e) => updateCertification(cert.id, { issueDate: e.target.value })}
                        placeholder="Year (e.g. 2025)"
                        className="w-full bg-white border border-[#E2E8F0] rounded-lg px-2.5 py-1 text-[13px] text-[#111827] focus:border-[#2563EB] focus:outline-none font-mono"
                      />
                      <div>
                        <input
                          type="url"
                          value={cert.credentialUrl || ''}
                          onChange={(e) => updateCertification(cert.id, { credentialUrl: e.target.value })}
                          onBlur={(e) => updateCertification(cert.id, { credentialUrl: tidyUrl(e.target.value) })}
                          placeholder="Verification Link (optional)"
                          className={`w-full bg-white border rounded-lg px-2.5 py-1 text-[13px] text-[#111827] focus:outline-none ${
                            validation.certCredentialErrors?.[cert.id]
                              ? 'border-red-500/70 focus:border-red-400'
                              : 'border-[#B6C2D4] focus:border-[#2563EB]'
                          }`}
                        />
                        {validation.certCredentialErrors?.[cert.id] && (
                          <p className="text-[13px] text-[#BE123C] mt-1">
                            {validation.certCredentialErrors[cert.id]}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* 7. Contact & Social Channels */}
      <div>
        <button
          onClick={() => handleSetOpenSection(openSection === 'contact' ? 'profile' : 'contact')}
          className="w-full h-12 px-4 flex items-center justify-between text-left hover:bg-[#F8FAFC] transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <Send className="w-4 h-4 shrink-0 text-[#2563EB]" />
            <div>
              <span className="text-sm font-semibold block">
                Contact & Social Channels
              </span>
            </div>
          </div>
          {openSection === 'contact' ? (
            <ChevronUp className="w-4 h-4 text-[#475569]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#475569]" />
          )}
        </button>

        {openSection === 'contact' && (
          <div className="px-4 pt-1 pb-5 space-y-3.5">
            <div>
              <label className="text-[13px] font-medium text-[#475569] block mb-1">
                Contact Inquiries Email
              </label>
              <input
                type="email"
                value={data.contact.email || ''}
                onChange={(e) =>
                  onChange({
                    ...data,
                    contact: { ...data.contact, email: e.target.value },
                  })
                }
                placeholder="contact@example.com"
                className="w-full bg-white border border-[#B6C2D4] rounded-xl px-3 py-2 text-base sm:text-sm text-[#111827] focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div>
              <label className="text-[13px] font-medium text-[#475569] block mb-1">
                Call-to-Action Message
              </label>
              <textarea
                rows={2}
                value={data.contact.contactCtaMessage || ''}
                onChange={(e) =>
                  onChange({
                    ...data,
                    contact: { ...data.contact, contactCtaMessage: e.target.value },
                  })
                }
                placeholder="Open for engineering opportunities and collaboration..."
                className="w-full bg-white border border-[#B6C2D4] rounded-xl px-3 py-2 text-base sm:text-sm text-[#111827] focus:border-[#2563EB] focus:outline-none resize-y leading-relaxed"
              />
            </div>

            {/* Additional Social Links */}
            <div className="space-y-3 pt-3 border-t border-[#E2E8F0]">
              <label className="text-[13px] font-medium text-[#475569] block">
                Additional Social & Community Channels
              </label>

              {data.contact.socialLinks.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-[13px]"
                >
                  <div className="flex items-center gap-2 truncate mr-2">
                    <span className="font-semibold text-[#2563EB]">{s.platform}:</span>
                    <span className="text-[#475569] truncate">{s.url}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeSocialLink(s.id)}
                    className="p-1 text-[#BE123C] hover:text-[#9F1239] cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={newSocialPlatform}
                  onChange={(e) => setNewSocialPlatform(e.target.value)}
                  placeholder="Platform (e.g. Discord)"
                  className="bg-white border border-[#B6C2D4] rounded-xl px-3 py-2 text-[13px] text-[#111827] focus:border-[#2563EB] focus:outline-none"
                />
                <input
                  type="url"
                  value={newSocialUrl}
                  onChange={(e) => setNewSocialUrl(e.target.value)}
                  onBlur={(e) => setNewSocialUrl(tidyUrl(e.target.value))}
                  placeholder="Profile URL (https://...)"
                  className="bg-white border border-[#B6C2D4] rounded-xl px-3 py-2 text-[13px] text-[#111827] focus:border-[#2563EB] focus:outline-none sm:col-span-2 font-mono"
                />
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={addSocialLink}
                leftIcon={<Plus className="w-3.5 h-3.5" />}
                className="text-[13px] border-[#E2E8F0] text-[#111827]"
              >
                Add Social Link
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* 0. Section Visibility Quick Controls */}
      <div>
        <button
          onClick={() => handleSetOpenSection(openSection === 'visibility' ? 'profile' : 'visibility')}
          className="w-full h-12 px-4 flex items-center justify-between text-left hover:bg-[#F8FAFC] transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <Sliders className="w-4 h-4 shrink-0 text-[#2563EB]" />
            <div>
              <span className="text-sm font-semibold block">
                Show or hide sections
              </span>
            </div>
          </div>
          {openSection === 'visibility' ? (
            <ChevronUp className="w-4 h-4 text-[#475569]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#475569]" />
          )}
        </button>

        {openSection === 'visibility' && (
          <div className="px-4 pt-1 pb-5 space-y-3">
            <p className="text-[13px] text-[#475569]">
              Toggle which sections appear on your portfolio:
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[13px]">
              {(
                [
                  ['about', 'About Me'],
                  ['skills', 'Skills'],
                  ['projects', 'Projects'],
                  ['experience', 'Experience'],
                  ['education', 'Education'],
                  ['achievements', 'Achievements'],
                  ['certifications', 'Certifications'],
                  ['contact', 'Contact'],
                ] as const
              ).map(([key, label]) => {
                const isVisible = data.sectionVisibility[key]
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => toggleVisibility(key)}
                    className={`flex items-center justify-between p-2 rounded-xl border text-[13px] transition-colors cursor-pointer ${
                      isVisible
                        ? 'bg-[#EFF6FF] text-[#2563EB] border-[#BFDBFE] font-semibold'
                        : 'bg-[#F8FAFC] text-[#475569] border-[#E2E8F0] opacity-60 line-through'
                    }`}
                  >
                    <span>{label}</span>
                    {isVisible ? (
                      <Eye className="w-3.5 h-3.5 text-[#2563EB]" />
                    ) : (
                      <EyeOff className="w-3.5 h-3.5 text-gray-500" />
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        )}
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

export default PortfolioEditor
