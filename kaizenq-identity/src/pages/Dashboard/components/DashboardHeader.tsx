import React from 'react'
import { Menu } from 'lucide-react'
import { PRLogo } from '../../../components/brand/PRLogo.tsx'
import { Avatar } from './Avatar.tsx'

export interface DashboardHeaderProps {
  onOpenMenu: () => void
  onOpenProfile: () => void
}

/** Phone and tablet top bar. On a computer the sidebar is always there instead. */
export const DashboardHeader: React.FC<DashboardHeaderProps> = ({ onOpenMenu, onOpenProfile }) => (
  <header className="lg:hidden sticky top-0 z-20 h-16 px-4 flex items-center justify-between bg-white border-b border-[#E2E8F0]">
    <button
      onClick={onOpenMenu}
      aria-label="Open menu"
      className="grid place-items-center w-11 h-11 -ml-2 rounded-xl text-[#1E293B] hover:bg-[#EEF3FB] cursor-pointer"
    >
      <Menu className="w-6 h-6" />
    </button>
    <PRLogo size="sm" theme="light" />
    <button onClick={onOpenProfile} aria-label="My profile" className="rounded-full cursor-pointer">
      <Avatar className="w-9 h-9 text-sm" />
    </button>
  </header>
)

export default DashboardHeader
