import React from 'react'
import type { ResumeData } from '../../types.ts'
import { ClassicAtsTemplate } from './ClassicAtsTemplate.tsx'
import { MinimalTemplate } from './MinimalTemplate.tsx'
import { ModernProfessionalTemplate } from './ModernProfessionalTemplate.tsx'
import { TechnicalTemplate } from './TechnicalTemplate.tsx'

/** The resume drawn in its chosen template. */
export const ResumeDocument: React.FC<{ data: ResumeData }> = ({ data }) => {
  switch (data.template) {
    case 'classic':
    case 'classic-ats':
      return <ClassicAtsTemplate data={data} />
    case 'technical':
      return <TechnicalTemplate data={data} />
    case 'minimal':
      return <MinimalTemplate data={data} />
    default:
      return <ModernProfessionalTemplate data={data} />
  }
}

export default ResumeDocument
