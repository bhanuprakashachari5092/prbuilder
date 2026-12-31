import React from 'react'
import { ShieldAlert, ArrowLeft, LogIn } from 'lucide-react'
import { PRLogo } from '../../../components/brand/PRLogo.tsx'

interface AdminAccessDeniedProps {
  onGoBack: () => void
  onSignInAgain?: () => void
}

export const AdminAccessDenied: React.FC<AdminAccessDeniedProps> = ({
  onGoBack,
  onSignInAgain,
}) => {
  return (
    <div className="min-h-screen bg-[#F5F8FF] flex flex-col items-center justify-center p-4 selection:bg-blue-100">
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200/80 shadow-xl shadow-slate-200/50 p-8 text-center">
        <div className="flex justify-center mb-6">
          <PRLogo size="md" tile animated={false} />
        </div>

        <div className="w-16 h-16 rounded-2xl bg-[#EFF6FF] flex items-center justify-center mx-auto mb-5 text-[#2563EB]">
          <ShieldAlert className="w-8 h-8" />
        </div>

        <h1 className="text-2xl font-bold text-[#14214F] tracking-tight mb-2">This page is for the site owner</h1>

        <p className="text-base text-[#475569] leading-relaxed mb-6">
          You are signed in with an account that cannot open the admin area.
        </p>

        <div className="flex flex-col gap-2.5">
          <button
            onClick={onGoBack}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white font-medium text-sm hover:bg-blue-700 active:scale-[0.99] transition-all shadow-sm shadow-blue-500/20 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to my workspace
          </button>

          {onSignInAgain && (
            <button
              onClick={onSignInAgain}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-medium text-sm hover:bg-slate-200 active:scale-[0.99] transition-all cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              Use another account
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
