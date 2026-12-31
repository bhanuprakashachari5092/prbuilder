import React from 'react'
import type { ResumeData, ValidationIssues } from '../types.ts'
import { ReadinessBar } from '../../../components/builder/ReadinessBar.tsx'

export interface ResumeValidationBarProps {
  data: ResumeData
}

export function validateResume(data: ResumeData): ValidationIssues {
  const missing: string[] = []
  let emailError: string | undefined
  let linkedinError: string | undefined
  let githubError: string | undefined
  let portfolioError: string | undefined

  if (!data.personalInfo.fullName.trim()) missing.push('Name')
  if (!data.personalInfo.title.trim()) missing.push('Job title')
  if (!data.personalInfo.email.trim()) {
    missing.push('Email')
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.personalInfo.email.trim())) {
    emailError = 'Check your email address'
  }

  if (!data.personalInfo.location.trim()) missing.push('Location')
  if (data.education.length === 0) missing.push('Education')

  const totalSkills =
    data.skills.languages.length +
    data.skills.frameworks.length +
    data.skills.tools.length
  if (totalSkills === 0) missing.push('Skills')

  // URL validations if provided
  if (
    data.personalInfo.linkedinUrl &&
    !/^https?:\/\//i.test(data.personalInfo.linkedinUrl)
  ) {
    linkedinError = 'The LinkedIn link must start with https://'
  }
  if (
    data.personalInfo.githubUrl &&
    !/^https?:\/\//i.test(data.personalInfo.githubUrl)
  ) {
    githubError = 'The GitHub link must start with https://'
  }
  if (
    data.personalInfo.portfolioUrl &&
    !/^https?:\/\//i.test(data.personalInfo.portfolioUrl)
  ) {
    portfolioError = 'The portfolio link must start with https://'
  }

  return {
    emailError,
    linkedinError,
    githubError,
    portfolioError,
    missingRequired: missing,
  }
}

export const ResumeValidationBar: React.FC<ResumeValidationBarProps> = ({ data }) => {
  const issues = validateResume(data)
  const totalRequiredWeight = 6
  const completedWeight = Math.max(0, totalRequiredWeight - issues.missingRequired.length)
  const completeness = Math.round((completedWeight / totalRequiredWeight) * 100)

  const problems = [issues.emailError, issues.linkedinError, issues.githubError, issues.portfolioError].filter(
    (problem) => problem !== undefined,
  )

  return <ReadinessBar percent={completeness} missing={issues.missingRequired} problems={problems} />
}

export default ResumeValidationBar
