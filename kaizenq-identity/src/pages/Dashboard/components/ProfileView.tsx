import React, { useState } from 'react'
import { Check } from 'lucide-react'
import { useAuth } from '../../../app/providers/AuthContext.tsx'
import { Button } from '../../../components/ui/Button.tsx'
import { ContentLoading } from '../../../components/ui/ContentLoading.tsx'
import { useSteadyLoading } from '../../../hooks/useSteadyLoading.ts'
import { PhotoOptions } from '../../../components/ui/PhotoOptions.tsx'
import { profileService, type Profile } from '../../../services/profileService.ts'
import { Avatar } from './Avatar.tsx'
import { Field } from './Field.tsx'
import { PageHeading } from './PageHeading.tsx'

const ProfileForm: React.FC<{ profile: Profile }> = ({ profile }) => {
  const { user, refreshProfile } = useAuth()
  const [form, setForm] = useState({
    display_name: profile.display_name ?? '',
    headline: profile.headline ?? '',
    location: profile.location ?? '',
    bio: profile.bio ?? '',
  })
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'failed' | 'no-name'>('idle')

  const set = (name: keyof typeof form) => (value: string) => {
    setForm((prev) => ({ ...prev, [name]: value }))
    setStatus('idle')
  }

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.display_name.trim()) {
      setStatus('no-name')
      return
    }
    setStatus('saving')
    const { error } = await profileService.updateProfile(profile.id, {
      display_name: form.display_name.trim(),
      headline: form.headline.trim(),
      location: form.location.trim(),
      bio: form.bio.trim(),
    })
    if (!error) await refreshProfile()
    setStatus(error ? 'failed' : 'saved')
  }

  const savePhoto = async (url: string) => {
    const { error } = await profileService.updateProfile(profile.id, { avatar_path: url })
    if (error) throw new Error('The photo was not saved. Check your internet connection, then try again.')
    await refreshProfile()
  }

  return (
    <form onSubmit={save} noValidate className="rounded-2xl bg-white p-5 sm:p-6 ring-1 ring-[#E2E8F0] max-w-3xl">
      <div className="flex items-center gap-5">
        <Avatar className="w-16 h-16 text-lg" />
        <PhotoOptions value={profile.avatar_path} onPick={savePhoto} />
      </div>

      <div className="mt-5 grid sm:grid-cols-2 gap-4">
        <Field
          label="Name"
          value={form.display_name}
          onChange={set('display_name')}
          error={status === 'no-name' ? 'Enter your name' : undefined}
          maxLength={80}
          autoComplete="name"
        />
        <Field label="Location" value={form.location} onChange={set('location')} placeholder="Hyderabad, India" maxLength={80} />
        <div className="sm:col-span-2">
          <Field
            label="Headline"
            value={form.headline}
            onChange={set('headline')}
            placeholder="Final year CSE student who builds web apps"
            maxLength={120}
          />
        </div>
        <div className="sm:col-span-2">
          <Field
            label="About you"
            value={form.bio}
            onChange={set('bio')}
            rows={5}
            maxLength={600}
            hint="Two or three sentences on what you study, build and want to do next."
          />
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-4">
        <Button type="submit" isLoading={status === 'saving'}>
          Save profile
        </Button>
        <p role="status" className={`text-sm ${status === 'failed' ? 'text-[#BE123C]' : 'text-emerald-800'}`}>
          {status === 'saved' && (
            <span className="inline-flex items-center gap-2 font-medium">
              <Check className="w-5 h-5" /> Saved
            </span>
          )}
          {status === 'failed' && 'Could not save. Check your internet connection, then try again.'}
        </p>
      </div>
      <p className="mt-4 text-sm text-[#475569]">Signed in as {user?.email}</p>
    </form>
  )
}

export const ProfileView: React.FC = () => {
  const { profile } = useAuth()
  const isLoading = useSteadyLoading(!profile)
  return (
    <div className="space-y-5">
      <PageHeading title="Profile">Your name and email are filled in for you when you start a resume or portfolio.</PageHeading>
      {profile && !isLoading ? (
        <ProfileForm key={profile.id} profile={profile} />
      ) : (
        <ContentLoading label="Getting your profile..." className="min-h-96 max-w-3xl" />
      )}
    </div>
  )
}

export default ProfileView
