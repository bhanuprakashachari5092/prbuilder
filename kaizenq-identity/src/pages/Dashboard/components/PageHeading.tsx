import React from 'react'

export interface PageHeadingProps {
  title: string
  children?: React.ReactNode
  action?: React.ReactNode
}

export const PageHeading: React.FC<PageHeadingProps> = ({ title, children, action }) => (
  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
    <div className="min-w-0">
      <h1 className="text-2xl font-bold tracking-tight text-balance">{title}</h1>
      {children && <p className="mt-1 max-w-xl text-sm leading-relaxed text-[#475569]">{children}</p>}
    </div>
    {action && <div className="shrink-0">{action}</div>}
  </div>
)

export default PageHeading
