import React from 'react'
import { PageContainer } from '../components/layout/PageContainer.tsx'
import { Hero } from '../components/home/Hero.tsx'
import { BuilderShowcase } from '../components/home/BuilderShowcase.tsx'
import { FeatureSection } from '../components/home/FeatureSection.tsx'
import { HowItWorksSection } from '../components/home/HowItWorksSection.tsx'
import { TemplatesSection } from '../components/home/TemplatesSection.tsx'
import { CTASection } from '../components/home/CTASection.tsx'
import { SeoHead } from '../components/seo/SeoHead.tsx'
import { HOME_SEO_METADATA } from '../lib/seo.ts'

export interface HomeProps {
  onOpenAuth?: (mode?: 'signin' | 'signup') => void
  onOpenBuilder?: () => void
}

export const Home: React.FC<HomeProps> = ({ onOpenAuth, onOpenBuilder }) => {
  return (
    <>
      <SeoHead metadata={HOME_SEO_METADATA} />
      <PageContainer
      onOpenAuth={onOpenAuth}
      onOpenBuilder={onOpenBuilder}
      fullBleedTop
    >
      {/* 1. Hero Section (headline beside a live 3D resume and portfolio scene) */}
      <Hero />

      {/* 2. Builder Showcase (Resume Builder & Portfolio Builder dual feature cards) */}
      <BuilderShowcase />

      {/* 3. Core Features Section (6-card responsive grid of genuine features) */}
      <FeatureSection />

      {/* 4. How It Works (Three-step linear progression) */}
      <HowItWorksSection />

      {/* 5. Curated Templates Gallery */}
      <TemplatesSection />

      {/* 6. Closing Call to Action: "Make your next opportunity count." */}
      <CTASection onGetStarted={onOpenBuilder} />
    </PageContainer>
    </>
  )
}

export default Home
