import React, { useRef, useState } from 'react'
import { Check, Upload } from 'lucide-react'
import { useAuth } from '../../app/providers/AuthContext.tsx'
import { largeGooglePhoto, PICTURE_TYPES, preparePhoto } from '../../lib/pictures.ts'
import { cn } from '../../lib/utils.ts'

export interface PhotoOptionsProps {
  /** The photo in use now. */
  value?: string | null
  /** Throw an error with a readable message if the photo could not be saved. */
  onPick: (url: string) => void | Promise<void>
}

const OPTION =
  'inline-flex items-center gap-2 h-10 px-3.5 rounded-xl border bg-white text-sm font-semibold text-[#111827] transition-colors cursor-pointer enabled:hover:bg-[#F5F8FE] disabled:cursor-not-allowed disabled:text-[#64748B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]'

const GoogleMark = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
    <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.5 5.5 0 0 1-2.4 3.600v3h3.900c2.2-2.1 3.5-5.1 3.5-8.800z" />
    <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.900l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.800-2.1-6.700-5H1.300v3.100A12 12 0 0 0 12 24z" />
    <path fill="#FBBC05" d="M5.300 14.300a7.2 7.2 0 0 1 0-4.600V6.600h-4a12 12 0 0 0 0 10.800l4-3.100z" />
    <path fill="#EA4335" d="M12 4.800c1.800 0 3.300.6 4.6 1.800l3.4-3.400A12 12 0 0 0 1.300 6.600l4 3.100c.9-2.9 3.6-4.9 6.700-4.900z" />
  </svg>
)

/** Two ways to set a photo: take the one on the person's Google account, or upload their own. */
export const PhotoOptions: React.FC<PhotoOptionsProps> = ({ value, onPick }) => {
  const { user } = useAuth()
  const [busy, setBusy] = useState<'google' | 'own' | null>(null)
  const [error, setError] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const googlePhoto = user?.googlePhotoURL ? largeGooglePhoto(user.googlePhotoURL) : null
  const usesGoogle = Boolean(googlePhoto && value) && largeGooglePhoto(value!) === googlePhoto

  const pick = async (from: 'google' | 'own', getUrl: () => string | Promise<string>) => {
    setBusy(from)
    setError(null)
    try {
      await onPick(await getUrl())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The photo was not saved. Try again.')
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="min-w-0">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={!googlePhoto || busy !== null}
          aria-pressed={usesGoogle}
          onClick={() => googlePhoto && pick('google', () => googlePhoto)}
          className={cn(OPTION, usesGoogle ? 'border-[#2563EB] bg-[#EFF6FF]' : 'border-[#CBD5E1]')}
        >
          <GoogleMark />
          {busy === 'google' ? 'Saving...' : 'Use Google photo'}
          {usesGoogle && <Check className="w-4 h-4 text-[#2563EB]" />}
        </button>
        <button
          type="button"
          disabled={busy !== null}
          onClick={() => fileRef.current?.click()}
          className={cn(OPTION, 'border-[#CBD5E1]')}
        >
          <Upload className="w-4 h-4 text-[#2563EB]" />
          {busy === 'own' ? 'Saving...' : 'Upload my photo'}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept={PICTURE_TYPES}
          aria-label="Upload my photo"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0]
            e.target.value = ''
            if (file) pick('own', () => preparePhoto(file))
          }}
        />
      </div>
      <p role={error ? 'alert' : undefined} className={cn('mt-1.5 text-[13px]', error ? 'text-[#BE123C]' : 'text-[#475569]')}>
        {error ||
          (googlePhoto
            ? 'Your own photo can be a JPG or PNG, up to 5 MB.'
            : 'JPG or PNG, up to 5 MB. Sign in with Google to use your Google photo.')}
      </p>
    </div>
  )
}

export default PhotoOptions
