import React from 'react'
import type { PortfolioData } from '../../types.ts'
import { validatePortfolio, calculatePortfolioCompleteness } from '../../validation.ts'
import { ReadinessBar } from '../../../../components/builder/ReadinessBar.tsx'

export interface PortfolioValidationBarProps {
  data: PortfolioData
}

export const PortfolioValidationBar: React.FC<PortfolioValidationBarProps> = ({ data }) => {
  const issues = validatePortfolio(data)
  const completeness = calculatePortfolioCompleteness(data)

  const problems = [
    issues.slugError,
    issues.emailError,
    issues.linkedinError,
    issues.githubError,
    issues.portfolioUrlError,
    issues.twitterUrlError,
    Object.keys(issues.liveUrlErrors).length > 0 ? 'A project live link must start with https://' : undefined,
    Object.keys(issues.projectGithubErrors ?? {}).length > 0 ? 'A project code link must start with https://' : undefined,
  ].filter((problem) => problem !== undefined)

  return <ReadinessBar percent={completeness} missing={issues.missingRequired} problems={problems} />
}

export default PortfolioValidationBar
