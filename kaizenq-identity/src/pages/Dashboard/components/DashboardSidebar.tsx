import React, { useEffect, useRef } from 'react'
import {
  AtSign,
  CreditCard,
  FileText,
  FolderGit2,
  Globe,
  House,
  LogOut,
  Send,
  Settings,
  User,
  X,
  type LucideIcon,
} from 'lucide-react'
import { PRLogo } from '../../../components/brand/PRLogo.tsx'
import { useAuth } from '../../../app/providers/AuthContext.tsx'
import { cn } from '../../../lib/utils.ts'
import type { DashboardTab } from '../types.ts'
import { Avatar } from './Avatar.tsx'

export interface DashboardSidebarProps {
  activeTab: DashboardTab
  onSelectTab: (tab: DashboardTab) => void
  onExitToHome: () => void
  isOpenMobile: boolean
  onCloseMobile: () => void
}

interface NavItem {
  id: DashboardTab
  label: string
  icon: LucideIcon
}

const NAV_GROUPS: NavItem[][] = [
  [
    { id: 'overview', label: 'Home', icon: House },
    { id: 'resume', label: 'Resume', icon: FileText },
    { id: 'portfolio', label: 'Portfolio', icon: Globe },
    { id: 'projects', label: 'Projects', icon: FolderGit2 },
  ],
  [
    { id: 'publish', label: 'Publish and share', icon: Send },
    { id: 'domain', label: 'Custom domain', icon: AtSign },
  ],
  [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'billing', label: 'Plans and payments', icon: CreditCard },
    { id: 'settings', label: 'Settings', icon: Settings },
  ],
]

export const DashboardSidebar: React.FC<DashboardSidebarProps> = ({
  activeTab,
  onSelectTab,
  onExitToHome,
  isOpenMobile,
  onCloseMobile,
}) => {
  const { user, profile, signOut } = useAuth()
  const drawer = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (isOpenMobile) drawer.current?.showModal()
    else drawer.current?.close()
  }, [isOpenMobile])

  const content = (
    <div className="flex flex-col h-full bg-white text-[#111827]">
      <div className="h-16 px-4 flex items-center justify-between shrink-0">
        <button onClick={onExitToHome} aria-label="Go to the PR Builder website" className="cursor-pointer">
          <PRLogo size="sm" theme="light" />
        </button>
        <button
          onClick={onCloseMobile}
          aria-label="Close menu"
          className="lg:hidden grid place-items-center w-11 h-11 -mr-2 rounded-xl hover:bg-[#EEF3FB] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav aria-label="Workspace" className="flex-1 overflow-y-auto px-3 pb-4">
        {NAV_GROUPS.map((group, i) => (
          <ul key={i} className={cn('space-y-0.5', i > 0 && 'mt-2 pt-2 border-t border-[#E8EEF8]')}>
            {group.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id
              return (
                <li key={id}>
                  <button
                    onClick={() => {
                      onCloseMobile()
                      onSelectTab(id)
                    }}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'w-full h-11 lg:h-9 px-3 flex items-center gap-2.5 rounded-lg text-sm text-left cursor-pointer transition-colors',
                      active
                        ? 'bg-[#DCE9FF] text-[#14214F] font-semibold'
                        : 'text-[#475569] font-medium hover:bg-[#F1F5FC] hover:text-[#111827]',
                    )}
                  >
                    <Icon className={cn('w-4.5 h-4.5 shrink-0', active && 'text-[#2563EB]')} />
                    {label}
                  </button>
                </li>
              )
            })}
          </ul>
        ))}
      </nav>

      <div className="shrink-0 p-3 border-t border-[#E8EEF8] flex items-center gap-2.5">
        <Avatar className="w-8 h-8 text-xs" />
        <div className="flex-1 min-w-0">
          <p className="truncate text-[13px] font-semibold">{profile?.display_name || user?.displayName || 'My account'}</p>
          <p className="truncate text-xs text-[#475569]">{user?.email}</p>
        </div>
        <button
          onClick={() => signOut()}
          aria-label="Sign out"
          title="Sign out"
          className="grid place-items-center w-9 h-9 shrink-0 rounded-xl text-[#475569] hover:bg-[#FFF1F2] hover:text-[#BE123C] cursor-pointer transition-colors"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </div>
  )

  return (
    <>
      <aside className="hidden lg:block fixed inset-y-0 left-0 z-30 w-56 border-r border-[#E2E8F0]">{content}</aside>
      <dialog
        ref={drawer}
        onClose={onCloseMobile}
        onClick={(e) => e.target === drawer.current && onCloseMobile()}
        aria-label="Menu"
        className="lg:hidden m-0 h-dvh max-h-none w-72 max-w-[85vw] shadow-2xl backdrop:bg-[#0B1433]/50"
      >
        {isOpenMobile && content}
      </dialog>
    </>
  )
}

export default DashboardSidebar
