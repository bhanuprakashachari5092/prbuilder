import React, { useState, useMemo, useEffect, useId, useRef } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import {
  Mail,
  ArrowRight,
  ArrowLeft,
  X,
  Check,
  Lock,
  User,
  AlertCircle,
  Eye,
  EyeOff,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react'
import { PRLogo } from '../../components/brand/PRLogo.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { authService } from '../../services/authService.ts'
import { isFirebaseConfigured } from '../../lib/firebase.ts'
import { ThreeDPreviewFrames } from './components/ThreeDPreviewFrames.tsx'
import { AuthCallbackView } from './components/AuthCallbackView.tsx'
import { useApp } from '../../app/providers/AppContext.ts'
import { useAuth } from '../../app/providers/AuthContext.tsx'

export interface AuthModalProps {
  isOpen: boolean
  onClose: () => void
  initialMode?: 'signin' | 'signup'
  onSuccess?: () => void
}

interface AuthCardContentProps {
  mode: 'signin' | 'signup' | 'forgot' | 'recovery'
  setMode: (mode: 'signin' | 'signup' | 'forgot' | 'recovery') => void
  onSuccess?: () => void
  onClose?: () => void
  isModal?: boolean
}

export const AuthCardContent: React.FC<AuthCardContentProps> = ({
  mode,
  setMode,
  onSuccess,
  onClose,
  isModal: _isModal = true,
}) => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [displayName, setDisplayName] = useState('')

  // Password visibility states
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const { targetRouteAfterAuth } = useApp()
  const { refreshUser } = useAuth()
  const fieldId = useId()
  const [resetEmail, setResetEmail] = useState('')
  const [notice, setNotice] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  const isConfigured = isFirebaseConfigured()

  // Handle the link from a password reset or verification email. Each link works once.
  const resetCode = useRef<string | null>(null)
  const linkHandled = useRef(false)
  useEffect(() => {
    if (linkHandled.current) return
    const { isRecovery, isSignupConfirmation, code } = authService.parseAuthUrl()
    if (!code || !(isRecovery || isSignupConfirmation)) return
    linkHandled.current = true
    // Keep the one-time code out of the address bar and history
    window.history.replaceState({}, '', '/auth')

    const handleLink = async () => {
      if (isRecovery) {
        resetCode.current = code
        const { email: account, error } = await authService.checkResetCode(code)
        if (error) {
          setErrorMsg(error.message)
          setMode('forgot')
        } else {
          setResetEmail(account || '')
        }
      } else {
        const { error } = await authService.verifyEmail(code)
        if (error) {
          setErrorMsg('This verification link has expired or was already used. If your email is still unverified, sign in and send a new link from your dashboard.')
        } else {
          setNotice('Your email is verified. You can sign in now.')
          await refreshUser()
        }
      }
    }
    handleLink()
  }, [setMode, refreshUser])

  // Calculate Password Strength for profile creation and recovery
  const passwordStrength = useMemo(() => {
    if (!password) return { score: 0, label: '', color: 'bg-slate-200' }
    let score = 0
    if (password.length >= 6) score += 1
    if (password.length >= 8) score += 1
    if (/[0-9]/.test(password)) score += 1
    if (/[A-Z]/.test(password) || /[^A-Za-z0-9]/.test(password)) score += 1

    if (score <= 1) return { score: 25, label: 'Weak', color: 'bg-rose-500' }
    if (score === 2) return { score: 50, label: 'Fair', color: 'bg-amber-500' }
    if (score === 3) return { score: 75, label: 'Good', color: 'bg-blue-500' }
    return { score: 100, label: 'Strong', color: 'bg-emerald-500' }
  }, [password])

  const finish = () => {
    onSuccess?.()
    onClose?.()
  }

  const handleGoogleSignIn = async () => {
    setErrorMsg(null)
    setGoogleLoading(true)
    try {
      const target = targetRouteAfterAuth || 'dashboard'
      const { user: signedInUser, error } = await authService.signInWithGoogle({ targetRoute: target })
      if (error) throw error
      if (signedInUser) {
        finish()
      }
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Google sign-in did not work. Please try again.')
    } finally {
      setGoogleLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (loading || googleLoading) return

    setErrorMsg(null)
    setSuccessMsg(null)
    setNotice(null)

    // Basic email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (mode !== 'recovery') {
      if (!email.trim() || !emailRegex.test(email.trim())) {
        setErrorMsg('Please enter a valid email address (e.g. name@university.edu).')
        return
      }
    }

    if (!isConfigured) {
      setErrorMsg('Sign-in is not set up on this site yet.')
      return
    }

    setLoading(true)

    try {
      if (mode === 'signup') {
        if (!displayName.trim()) {
          setErrorMsg('Please enter your full name.')
          return
        }
        if (password.length < 6) {
          setErrorMsg('Password must be at least 6 characters long.')
          return
        }
        if (password !== confirmPassword) {
          setErrorMsg('Passwords do not match. Please verify your password.')
          return
        }

        const { error } = await authService.signUp(email.trim(), password, displayName.trim())
        if (error) {
          setErrorMsg(error.message)
          return
        }
        finish()
      } else if (mode === 'signin') {
        if (!password) {
          setErrorMsg('Please enter your account password.')
          return
        }

        const { error } = await authService.signIn(email.trim(), password)
        if (error) {
          setErrorMsg(error.message)
          return
        }
        finish()
      } else if (mode === 'forgot') {
        const { error } = await authService.resetPassword(email.trim())
        if (error) {
          setErrorMsg(error.message)
          return
        }
        setSuccessMsg(`If ${email.trim()} has an account, a reset link is on its way.`)
      } else if (mode === 'recovery') {
        if (password.length < 6) {
          setErrorMsg('New password must be at least 6 characters long.')
          return
        }
        if (password !== confirmPassword) {
          setErrorMsg('Passwords do not match. Please verify your password.')
          return
        }

        if (!resetCode.current) {
          setErrorMsg('Open the link in your password reset email to choose a new password.')
          return
        }
        const { error } = await authService.completePasswordReset(resetCode.current, password)
        if (error) {
          setErrorMsg(error.message)
          return
        }
        resetCode.current = null

        const { error: signInError } = await authService.signIn(resetEmail, password)
        if (signInError) {
          setNotice('Your password is changed. Sign in with the new one.')
          setPassword('')
          setConfirmPassword('')
          setMode('signin')
          return
        }
        finish()
      }
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'An unexpected authentication error occurred.')
    } finally {
      setLoading(false)
    }
  }

  const isSingleCol = mode === 'forgot' || mode === 'recovery'

  return (
    <div className={isSingleCol ? 'w-full' : 'grid grid-cols-1 lg:grid-cols-12 gap-0'}>
      {/* LEFT COLUMN: 3D Perspective Browser Iframes & Live Mockups (Visible on Desktop for Sign In & Sign Up) */}
      {!isSingleCol && (
        <div className="hidden lg:block lg:col-span-6">
          <ThreeDPreviewFrames />
        </div>
      )}

      {/* RIGHT COLUMN: Full Animated Login / Profile Creation / Recovery Card */}
      <div className={isSingleCol ? 'w-full p-6 sm:p-8 flex flex-col justify-between' : 'col-span-1 lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between'}>
        <div>
          {/* Brand Header */}
          <div className="text-center sm:text-left mb-6">
            <div className="flex items-center justify-between mb-3">
              <PRLogo size="md" />
            </div>

            {mode === 'forgot' && !successMsg && (
              <button
                type="button"
                onClick={() => {
                  setErrorMsg(null)
                  setSuccessMsg(null)
                  setMode('signin')
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline mb-3 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Sign In</span>
              </button>
            )}

            <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              {mode === 'signup'
                ? 'Create your account'
                : mode === 'signin'
                ? 'Welcome back'
                : mode === 'recovery'
                ? 'Choose a new password'
                : 'Reset your password'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {mode === 'signup'
                ? 'Build an ATS-friendly resume and a portfolio with its own link.'
                : mode === 'signin'
                ? 'Sign in to open your resume and portfolio.'
                : mode === 'recovery'
                ? `This will be the new password for ${resetEmail || 'your account'}.`
                : 'Enter your account email and we will send you a reset link.'}
            </p>
          </div>

          {/* Animated Tab Switcher between Sign In & Sign Up */}
          {mode !== 'forgot' && mode !== 'recovery' && (
            <div className="relative p-1 rounded-2xl bg-slate-100 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700 flex mb-5">
              <button
                type="button"
                onClick={() => {
                  setErrorMsg(null)
                  setMode('signin')
                }}
                className={`relative flex-1 py-2 text-xs font-bold rounded-xl transition-colors duration-200 z-10 ${
                  mode === 'signin'
                    ? 'text-blue-600 dark:text-white'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
                }`}
              >
                {mode === 'signin' && (
                  <motion.div
                    layoutId="activeAuthTab"
                    className="absolute inset-0 bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200/50 dark:border-slate-700"
                    transition={{ type: 'spring', bounce: 0.2, duration: 0.4 }}
                  />
                )}
                <span className="relative z-10">Sign In</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setErrorMsg(null)
                  setMode('signup')
                }}
                className={`relative flex-1 py-2 text-xs font-bold rounded-xl transition-colors duration-200 z-10 ${
                  mode === 'signup'
                    ? 'text-blue-600 dark:text-white'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
                }`}
              >
                {mode === 'signup' && (
                  <motion.div
                    layoutId="activeAuthTab"
                    className="absolute inset-0 bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200/50 dark:border-slate-700"
                    transition={{ type: 'spring', bounce: 0.2, duration: 0.4 }}
                  />
                )}
                <span className="relative z-10">Create Account</span>
              </button>
            </div>
          )}

          {/* Google OAuth Quick Button (Sign In & Sign Up only) */}
          {(mode === 'signin' || mode === 'signup') && (
            <div className="mb-4">
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={loading || googleLoading}
                aria-label="Continue with Google"
                className="w-full flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-750 transition-colors shadow-xs disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              >
                {googleLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-blue-600 shrink-0" />
                    <span>Connecting to Google...</span>
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                      />
                    </svg>
                    <span>Continue with Google</span>
                  </>
                )}
              </button>
              <div className="relative my-4 text-center">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-200 dark:border-slate-800" />
                </div>
                <span className="relative px-3 bg-white dark:bg-slate-900 text-[11px] font-medium text-slate-400 uppercase tracking-wider">
                  or with email
                </span>
              </div>
            </div>
          )}

          {notice && (
            <p
              role="status"
              className="mb-4 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm font-medium text-emerald-800 flex items-start gap-2.5"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              {notice}
            </p>
          )}

          {/* Error Alert */}
          <AnimatePresence>
            {errorMsg && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                role="alert"
                className="mb-4 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-sm text-rose-700 dark:text-rose-300"
              >
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
                  <div className="leading-relaxed font-medium">{errorMsg}</div>
                </div>

              </motion.div>
            )}
          </AnimatePresence>

          {/* Success Message Banner */}
          {successMsg ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="py-6 text-center space-y-3"
            >
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400 mx-auto flex items-center justify-center shadow-md">
                <Check className="w-6 h-6" />
              </div>
              <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">{successMsg}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Follow the instructions in the email to set a new password.
              </p>

              {mode === 'forgot' && (
                <div className="space-y-4 pt-2 text-center max-w-sm mx-auto">
                  <div className="p-3.5 rounded-xl bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/70 text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed text-left">
                    <p className="font-semibold text-blue-900 dark:text-blue-300 mb-1 flex items-center gap-1.5">
                      Didn't see the email?
                    </p>
                    <ul className="list-disc list-inside space-y-0.5 text-slate-600 dark:text-slate-400">
                      <li>Check your <strong>Spam</strong> or <strong>Promotions</strong> folder.</li>
                      <li>Allow 1-2 minutes for email dispatch.</li>
                      <li>Make sure the email address is spelled correctly.</li>
                    </ul>
                  </div>

                  <div className="flex flex-col gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setSuccessMsg(null)
                        setErrorMsg(null)
                        setMode('signin')
                      }}
                      className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold text-xs shadow-sm transition-all cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Return to Sign In</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setSuccessMsg(null)
                        setErrorMsg(null)
                      }}
                      className="text-[11px] text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 font-medium cursor-pointer transition-colors pt-0.5"
                    >
                      Didn't get the email? Try again
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          ) : (
            /* Animated Interactive Form */
            <form onSubmit={handleSubmit} className="space-y-3.5">
              {/* Full Name / Display Name when creating profile */}
              {mode === 'signup' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <label htmlFor={`${fieldId}-name`} className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id={`${fieldId}-name`}
                      autoComplete="name"
                      type="text"
                      required
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="e.g. Alexander Vance"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                    />
                  </div>
                </motion.div>
              )}

              {/* Email Address (Hidden in Recovery mode) */}
              {mode !== 'recovery' && (
                <div>
                  <label htmlFor={`${fieldId}-email`} className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id={`${fieldId}-email`}
                      autoComplete="email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@university.edu"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                    />
                  </div>
                </div>
              )}

              {/* Password Field (Hidden in Forgot Password mode) */}
              {mode !== 'forgot' && (
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor={`${fieldId}-password`} className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {mode === 'recovery' ? 'New Password' : 'Password'}
                    </label>
                    {mode === 'signin' && (
                      <button
                        type="button"
                        onClick={() => {
                          setErrorMsg(null)
                          setMode('forgot')
                        }}
                        className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id={`${fieldId}-password`}
                      autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={mode === 'recovery' ? 'Enter new password (min 6 characters)' : 'Enter password (min 6 characters)'}
                      className="w-full pl-9 pr-10 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors focus:outline-none"
                      title={showPassword ? 'Hide password' : 'Show password'}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4 text-blue-500" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>

                  {/* Password Strength Indicator (Signup & Recovery) */}
                  {(mode === 'signup' || mode === 'recovery') && password.length > 0 && (
                    <div className="mt-2 space-y-1">
                      <div className="flex justify-between items-center text-[10px] text-slate-500 font-medium">
                        <span>Password Strength:</span>
                        <span className="font-semibold text-slate-700 dark:text-slate-300">
                          {passwordStrength.label}
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <motion.div
                          className={`h-full ${passwordStrength.color}`}
                          initial={{ width: 0 }}
                          animate={{ width: `${passwordStrength.score}%` }}
                          transition={{ duration: 0.3 }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Confirm Password (Signup & Recovery) */}
              {(mode === 'signup' || mode === 'recovery') && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor={`${fieldId}-confirm`} className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Confirm {mode === 'recovery' ? 'New Password' : 'Password'}
                    </label>
                    {confirmPassword.length > 0 && (
                      <span
                        className={`text-[10px] font-semibold flex items-center gap-1 ${
                          password === confirmPassword ? 'text-emerald-500' : 'text-rose-500'
                        }`}
                      >
                        {password === confirmPassword ? (
                          <>
                            <CheckCircle2 className="w-3 h-3" /> Passwords match
                          </>
                        ) : (
                          'Passwords do not match'
                        )}
                      </span>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id={`${fieldId}-confirm`}
                      autoComplete="new-password"
                      type={showConfirmPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className="w-full pl-9 pr-10 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors focus:outline-none"
                      title={showConfirmPassword ? 'Hide password' : 'Show password'}
                      aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="w-4 h-4 text-blue-500" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </motion.div>
              )}

              {/* Primary Submit Button */}
              <div className="pt-2">
                <Button
                  type="submit"
                  variant="primary"
                  fullWidth
                  size="md"
                  isLoading={loading}
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                  className="py-2.5 font-semibold text-sm shadow-sm bg-blue-600 hover:bg-blue-700 text-white"
                >
                  {mode === 'signup'
                    ? 'Create Account'
                    : mode === 'signin'
                    ? 'Sign In'
                    : mode === 'recovery'
                    ? 'Save New Password'
                    : 'Send Password Reset Link'}
                </Button>
              </div>
            </form>
          )}
        </div>

        {/* Card Footer: Mode Switcher */}
        <div className="mt-6 pt-4 border-t border-slate-200/80 dark:border-slate-800 text-center">
          <div className="text-xs text-slate-500">
            {mode === 'recovery' ? (
              <span>
                Want to cancel password reset?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg(null)
                    setSuccessMsg(null)
                    try {
                      sessionStorage.removeItem('prbuilder_auth_mode')
                    } catch {
                      // ignore
                    }
                    setMode('signin')
                  }}
                  className="text-blue-600 dark:text-blue-400 hover:underline font-bold cursor-pointer"
                >
                  Back to Sign In
                </button>
              </span>
            ) : mode === 'forgot' ? (
              <span>
                Remember your password?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg(null)
                    setSuccessMsg(null)
                    setMode('signin')
                  }}
                  className="text-blue-600 dark:text-blue-400 hover:underline font-bold cursor-pointer"
                >
                  Back to Sign In
                </button>
              </span>
            ) : mode === 'signup' ? (
              <span>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg(null)
                    setMode('signin')
                  }}
                  className="text-blue-600 dark:text-blue-400 hover:underline font-bold cursor-pointer"
                >
                  Sign In
                </button>
              </span>
            ) : (
              <span>
                New to PR Builder?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg(null)
                    setMode('signup')
                  }}
                  className="text-blue-600 dark:text-blue-400 hover:underline font-bold cursor-pointer"
                >
                  Create Account
                </button>
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

const AuthDialog: React.FC<Omit<AuthModalProps, 'isOpen'>> = ({
  onClose,
  initialMode = 'signup',
  onSuccess,
}) => {
  const [mode, setMode] = useState<'signin' | 'signup' | 'forgot' | 'recovery'>(initialMode)
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef(onClose)
  useEffect(() => {
    closeRef.current = onClose
  })

  // Behaves as a proper dialog: takes focus, closes with Escape, holds the page behind it still
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null
    dialogRef.current?.focus()
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeRef.current()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = overflow
      opener?.focus?.()
    }
  }, [])

  return (
    <div className="fixed inset-0 z-50 flex justify-center p-3 sm:p-5 bg-slate-950/70 overflow-y-auto animate-fade-in">
      <motion.div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Sign in or create an account"
        tabIndex={-1}
        initial={{ opacity: 0, scale: 0.94, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 15 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        className={`w-full ${mode === 'forgot' || mode === 'recovery' ? 'max-w-md' : 'max-w-5xl'} rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xl relative overflow-hidden my-auto focus:outline-none`}
      >
        {/* Close Modal Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer"
          aria-label="Close dialog"
        >
          <X className="w-5 h-5" />
        </button>

        <AuthCardContent
          mode={mode}
          setMode={setMode}
          onSuccess={onSuccess}
          onClose={onClose}
          isModal={true}
        />
      </motion.div>
    </div>
  )
}

/** Mounted fresh on every open, so it always starts on the tab that was asked for. */
export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, ...props }) =>
  isOpen ? <AuthDialog {...props} /> : null

export const AuthPage: React.FC<{
  initialMode?: 'signin' | 'signup'
  onSuccess?: (targetRoute?: string) => void
  onBackHome?: () => void
}> = ({ initialMode = 'signin', onSuccess, onBackHome }) => {
  const [mode, setMode] = useState<'signin' | 'signup' | 'forgot' | 'recovery'>(() =>
    authService.parseAuthUrl().isRecovery ? 'recovery' : initialMode,
  )
  const { setCurrentRoute, targetRouteAfterAuth, setTargetRouteAfterAuth } = useApp()
  const { user, isLoading } = useAuth()

  const isOAuthCallback = typeof window !== 'undefined' && authService.parseOAuthCallback().isCallback

  // If user is already authenticated and not in password recovery, redirect to destination
  useEffect(() => {
    if (!isLoading && user && !isOAuthCallback && mode !== 'recovery') {
      const dest = targetRouteAfterAuth || 'dashboard'
      setTargetRouteAfterAuth(null)
      setCurrentRoute(dest)
    }
  }, [user, isLoading, isOAuthCallback, mode, targetRouteAfterAuth, setTargetRouteAfterAuth, setCurrentRoute])

  const handleSuccess = (targetRoute?: string) => {
    const destination = targetRoute || targetRouteAfterAuth || 'dashboard'
    if (onSuccess) {
      onSuccess(destination)
    } else {
      setCurrentRoute(destination)
    }
  }

  const handleBack = () => {
    if (onBackHome) {
      onBackHome()
    } else {
      setCurrentRoute('home')
    }
  }

  if (isOAuthCallback) {
    return (
      <div className="min-h-screen bg-[#14214F] flex flex-col items-center justify-center p-4 sm:p-6 relative overflow-hidden">

        <div className="w-full max-w-md relative z-10">
          <AuthCallbackView
            onSuccess={handleSuccess}
            onCancel={() => {
              if (typeof window !== 'undefined') {
                window.history.replaceState({}, document.title, '/auth')
              }
              setMode('signin')
            }}
          />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#14214F] flex flex-col items-center justify-center p-4 sm:p-6 relative overflow-hidden">

      <div className={`w-full ${mode === 'forgot' || mode === 'recovery' ? 'max-w-md' : 'max-w-5xl'} relative z-10 transition-all duration-300`}>
        <div className="mb-6 flex items-center justify-between">
          <button
            onClick={handleBack}
            className="flex items-center gap-2 text-[#DCE9FF] hover:text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Back to home
          </button>
        </div>

        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xl overflow-hidden">
          <AuthCardContent
            mode={mode}
            setMode={setMode}
            onSuccess={handleSuccess}
            isModal={false}
          />
        </div>
      </div>
    </div>
  )
}

export default AuthModal
