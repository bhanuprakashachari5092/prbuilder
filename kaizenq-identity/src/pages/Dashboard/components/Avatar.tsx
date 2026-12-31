import React from 'react'
import { useAuth } from '../../../app/providers/AuthContext.tsx'
import { cn } from '../../../lib/utils.ts'

/** The signed-in person's photo, or their initials. */
export const Avatar: React.FC<{ className?: string }> = ({ className }) => {
  const { user, profile } = useAuth()
  const name = profile?.display_name || user?.displayName || user?.email || ''
  const initials = name
    .split(/[\s@.]+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase()

  return profile?.avatar_path ? (
    <img src={profile.avatar_path} alt="" referrerPolicy="no-referrer" className={cn('shrink-0 rounded-full object-cover', className)} />
  ) : (
    <span
      aria-hidden="true"
      className={cn('shrink-0 grid place-items-center rounded-full bg-[#14214F] font-bold text-white', className)}
    >
      {initials}
    </span>
  )
}

export default Avatar
