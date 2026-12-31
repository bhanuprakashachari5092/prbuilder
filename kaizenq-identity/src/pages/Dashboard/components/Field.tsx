import React, { useId } from 'react'
import { cn } from '../../../lib/utils.ts'

const INPUT =
  'mt-1.5 block w-full rounded-xl border border-[#94A3B8] bg-white px-3 text-base sm:text-sm text-[#111827] placeholder:text-[#64748B] focus:outline-2 focus:outline-offset-0 focus:outline-[#2563EB]'

export interface FieldProps {
  label: string
  value: string
  onChange: (value: string) => void
  hint?: string
  error?: string
  placeholder?: string
  maxLength?: number
  rows?: number
  required?: boolean
  inputMode?: 'url'
  autoComplete?: string
}

/** A labelled text box. Pass rows for a longer answer. */
export const Field: React.FC<FieldProps> = ({ label, value, onChange, hint, error, rows, ...input }) => {
  const id = useId()
  const note = error || hint
  const shared = {
    id,
    value,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': note ? `${id}-note` : undefined,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(e.target.value),
    ...input,
  }
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold text-[#1E293B]">
        {label}
      </label>
      {rows ? (
        <textarea {...shared} rows={rows} className={cn(INPUT, 'py-2 leading-relaxed', error && 'border-[#BE123C]')} />
      ) : (
        <input {...shared} type="text" className={cn(INPUT, 'h-11 sm:h-10', error && 'border-[#BE123C]')} />
      )}
      {note && (
        <p id={`${id}-note`} className={cn('mt-1 text-[13px]', error ? 'text-[#BE123C]' : 'text-[#475569]')}>
          {note}
        </p>
      )}
    </div>
  )
}

export default Field
