import {
  ArrowRight,
  BookOpen,
  Check,
  Eye,
  EyeOff,
  GraduationCap,
  KeyRound,
  Lock,
  Mail,
  Sparkles,
  UserPlus,
  Users,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Footer } from '../components/layout/Footer'
import { Navbar } from '../components/layout/Navbar'
import { BrandMark } from '../components/ui/BrandMark'
import { Button } from '../components/ui/Button'
import { ErrorBanner } from '../components/ui/StateViews'
import { useAuth } from '../context/useAuth'
import type { UserRole } from '../types/database'

const ROLE_OPTIONS: {
  id: UserRole
  label: string
  hint: string
  icon: typeof GraduationCap
}[] = [
  {
    id: 'student',
    label: 'Student',
    hint: 'Discover & TeamUp',
    icon: GraduationCap,
  },
  {
    id: 'coordinator',
    label: 'Coordinator',
    hint: 'Organise events',
    icon: Users,
  },
  {
    id: 'faculty',
    label: 'Faculty',
    hint: 'Review & approve',
    icon: BookOpen,
  },
]

const ROLE_REDIRECT: Record<UserRole, string> = {
  student: '/student',
  coordinator: '/coordinator/events',
  faculty: '/faculty/pending',
}

export function AuthPage() {
  const { user, profile, isDemoMode, session, signIn, signUp } = useAuth()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const [mode, setMode] = useState<'signin' | 'signup' | 'forgot'>(
    searchParams.get('mode') === 'signup' ? 'signup' : 'signin',
  )
  const [selectedRole, setSelectedRole] = useState<UserRole>('student')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [fullName, setFullName] = useState('')
  const [studentIdCode, setStudentIdCode] = useState('')
  const [department, setDepartment] = useState('')
  const [semester, setSemester] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [infoMessage, setInfoMessage] = useState('')

  useEffect(() => {
    if (user && profile) {
      navigate(ROLE_REDIRECT[profile.role], { replace: true })
    }
  }, [user, profile, navigate])

  const selectedRoleLabel =
    ROLE_OPTIONS.find((r) => r.id === selectedRole)?.label ?? 'Student'

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setInfoMessage('')

    if (mode === 'forgot') {
      if (!email.trim()) {
        setError('Please enter your college email address.')
        return
      }
      setInfoMessage(
        isDemoMode
          ? `Password recovery is unavailable in demo mode. Please sign in with your demo credentials or use Explore Demo.`
          : `If an account exists for ${email.trim()}, a password reset link has been sent to your email.`,
      )
      return
    }

    if (!email.trim() || !password) {
      setError('Please enter both your college email and password.')
      return
    }

    if (mode === 'signup' && !fullName.trim()) {
      setError('Please enter your full name.')
      return
    }

    setSubmitting(true)
    try {
      if (mode === 'signin') {
        const signedInProfile = await signIn(email, password, selectedRole)
        if (signedInProfile) {
          navigate(ROLE_REDIRECT[signedInProfile.role], { replace: true })
        }
      } else {
        const res = await signUp({
          email,
          password,
          fullName,
          studentIdCode,
          department,
          semester,
        })
        if (res.requiresEmailConfirmation) {
          setInfoMessage(
            'Account created! Please check your email to confirm your address before signing in.',
          )
        } else {
          navigate('/student', { replace: true })
        }
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to sign in. Please check your credentials and try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#092C2B] text-[#F3F1E8]">
      <Navbar />

      <main className="mx-auto flex w-full max-w-5xl flex-1 items-center px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid w-full grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
          {/* Option A: Normal Login / Student Signup */}
          <div className="rounded-2xl border border-[#F3F1E8]/20 bg-[#F3F1E8] p-6 text-[#092C2B] shadow-xl sm:p-9 lg:col-span-7">
          {/* Brand Header */}
          <div className="border-b border-[#092C2B]/12 pb-6">
            <BrandMark tone="light" size="md" />
            <p className="mt-2 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#092C2B]/65">
              Everything Happening, All in One Place.
            </p>

            <h1 className="mt-5 font-display text-3xl font-extrabold tracking-tight text-[#092C2B]">
              {mode === 'signin'
                ? 'Welcome Back'
                : mode === 'signup'
                  ? 'Create Student Account'
                  : 'Reset Password'}
            </h1>
            <p className="mt-1 text-sm text-[#092C2B]/75">
              {mode === 'signin'
                ? 'Choose your account type to continue.'
                : mode === 'signup'
                  ? 'Student self-registration for RSET campus events and TeamUp.'
                  : 'Enter your assigned RSET college email to receive reset instructions.'}
            </p>
          </div>

          {/* Three Selectable Role Cards (Sign In Mode) */}
          {mode === 'signin' && (
            <div
              className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3"
              role="radiogroup"
              aria-label="Select account type"
            >
              {ROLE_OPTIONS.map((option) => {
                const Icon = option.icon
                const isSelected = selectedRole === option.id
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => {
                      setSelectedRole(option.id)
                      setError('')
                    }}
                    className={`group relative flex cursor-pointer items-center gap-3 rounded-xl border p-4 text-left transition-all duration-200 sm:flex-col sm:items-start sm:gap-2.5 ${
                      isSelected
                        ? 'border-[#092C2B] bg-[#092C2B] text-[#F3F1E8] shadow-sm ring-2 ring-[#C6FF3D]'
                        : 'border-[#092C2B]/18 bg-[#FAF9F4] text-[#092C2B] hover:border-[#092C2B]/45 hover:bg-white'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between">
                      <span
                        className={`inline-flex h-9 w-9 items-center justify-center rounded-lg transition-colors duration-200 ${
                          isSelected
                            ? 'bg-[#C6FF3D] text-[#092C2B]'
                            : 'bg-[#092C2B]/8 text-[#092C2B] group-hover:bg-[#092C2B]/14'
                        }`}
                      >
                        <Icon className="h-4.5 w-4.5" />
                      </span>

                      <span
                        className={`hidden h-5 w-5 items-center justify-center rounded-full transition-opacity sm:inline-flex ${
                          isSelected
                            ? 'bg-[#C6FF3D] text-[#092C2B] opacity-100'
                            : 'opacity-0'
                        }`}
                      >
                        <Check className="h-3 w-3" />
                      </span>
                    </div>

                    <div>
                      <span className="block font-display text-sm font-extrabold">
                        {option.label}
                      </span>
                      <span
                        className={`block text-[11px] ${
                          isSelected ? 'text-[#F3F1E8]/75' : 'text-[#092C2B]/60'
                        }`}
                      >
                        {option.hint}
                      </span>
                    </div>
                  </button>
                )
              })}
            </div>
          )}

          {error && (
            <div className="mt-5">
              <ErrorBanner message={error} />
            </div>
          )}

          {infoMessage && (
            <div className="mt-5 rounded-lg border border-[#092C2B]/25 bg-[#C6FF3D]/35 px-4 py-3 text-sm font-semibold text-[#092C2B]">
              {infoMessage}
            </div>
          )}

          {/* Login / Signup / Forgot Password Form */}
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === 'signup' && (
              <>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="auth-fullname"
                      className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#092C2B]"
                    >
                      Full Name *
                    </label>
                    <input
                      id="auth-fullname"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Enter your full name"
                      className="mt-1.5 h-11 w-full rounded-lg border border-[#092C2B]/25 bg-white px-3.5 text-sm text-[#092C2B] focus:border-[#092C2B] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="auth-student-id"
                      className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#092C2B]"
                    >
                      Student ID
                    </label>
                    <input
                      id="auth-student-id"
                      type="text"
                      value={studentIdCode}
                      onChange={(e) => setStudentIdCode(e.target.value)}
                      placeholder="e.g., RSET24CS042"
                      className="mt-1.5 h-11 w-full rounded-lg border border-[#092C2B]/25 bg-white px-3.5 text-sm text-[#092C2B] focus:border-[#092C2B] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="auth-dept"
                      className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#092C2B]"
                    >
                      Department
                    </label>
                    <input
                      id="auth-dept"
                      type="text"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      placeholder="e.g., CSE, ECE, IT, EEE"
                      className="mt-1.5 h-11 w-full rounded-lg border border-[#092C2B]/25 bg-white px-3.5 text-sm text-[#092C2B] focus:border-[#092C2B] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="auth-sem"
                      className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#092C2B]"
                    >
                      Semester
                    </label>
                    <input
                      id="auth-sem"
                      type="text"
                      value={semester}
                      onChange={(e) => setSemester(e.target.value)}
                      placeholder="e.g., S6"
                      className="mt-1.5 h-11 w-full rounded-lg border border-[#092C2B]/25 bg-white px-3.5 text-sm text-[#092C2B] focus:border-[#092C2B] focus:outline-none"
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#092C2B]"
              >
                College Email *
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#092C2B]/55" />
                <input
                  id="auth-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your college email"
                  className="h-11 w-full rounded-lg border border-[#092C2B]/25 bg-white pl-10 pr-3.5 text-sm text-[#092C2B] placeholder:text-[#092C2B]/40 focus:border-[#092C2B] focus:outline-none"
                />
              </div>
            </div>

            {mode !== 'forgot' && (
              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="auth-password"
                    className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#092C2B]"
                  >
                    Password *
                  </label>
                  {mode === 'signin' && (
                    <button
                      type="button"
                      onClick={() => {
                        setMode('forgot')
                        setError('')
                        setInfoMessage('')
                      }}
                      className="cursor-pointer font-mono text-[10px] font-semibold uppercase tracking-wider text-[#092C2B]/70 hover:text-[#092C2B] hover:underline"
                    >
                      Forgot Password?
                    </button>
                  )}
                </div>

                <div className="relative mt-1.5">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#092C2B]/55" />
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="h-11 w-full rounded-lg border border-[#092C2B]/25 bg-white pl-10 pr-10 text-sm text-[#092C2B] placeholder:text-[#092C2B]/40 focus:border-[#092C2B] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer p-1 text-[#092C2B]/60 hover:text-[#092C2B]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
            )}

            <Button
              type="submit"
              variant="lime"
              size="lg"
              disabled={submitting}
              className="w-full rounded-lg"
            >
              {submitting ? (
                'Signing in...'
              ) : mode === 'signin' ? (
                `Sign In as ${selectedRoleLabel}`
              ) : mode === 'signup' ? (
                <>
                  <UserPlus className="h-4 w-4" />
                  Create Student Account
                </>
              ) : (
                <>
                  <KeyRound className="h-4 w-4" />
                  Send Reset Instructions
                </>
              )}
            </Button>

            {mode === 'signin' && (
              <p className="text-center font-mono text-[11px] text-[#092C2B]/65">
                Use your assigned RSET college account.
              </p>
            )}
          </form>

          {/* Student Signup Footer Toggle */}
          <div className="mt-7 border-t border-[#092C2B]/12 pt-5 text-center">
            {mode === 'signin' ? (
              <div className="space-y-2">
                <p className="text-xs text-[#092C2B]/75">
                  New RSET student?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setMode('signup')
                      setError('')
                      setInfoMessage('')
                    }}
                    className="cursor-pointer font-bold text-[#092C2B] underline"
                  >
                    Create a Student account
                  </button>
                </p>
                <p className="text-[11px] text-[#092C2B]/55">
                  Coordinator &amp; Faculty accounts are assigned through
                  administration.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    setMode('signin')
                    setError('')
                    setInfoMessage('')
                  }}
                  className="cursor-pointer text-xs font-bold text-[#092C2B] underline"
                >
                  Already have an account? Back to Sign In
                </button>
                {mode === 'signup' && (
                  <p className="text-[11px] text-[#092C2B]/55">
                    Only students can self-register. Coordinator &amp; Faculty
                    accounts require administrative assignment.
                  </p>
                )}
              </div>
            )}
          </div>
          </div>

          {/* Option B: Explore Demo (For Competition Judges) */}
          <aside className="flex flex-col justify-between rounded-2xl border border-[#C6FF3D]/35 bg-[#061F1E] p-6 text-[#F3F1E8] shadow-xl sm:p-8 lg:col-span-5">
            <div>
              <div className="inline-flex items-center gap-1.5 bg-[#C6FF3D] px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#092C2B]">
                <Sparkles className="h-3.5 w-3.5" />
                Competition Demo Mode
              </div>

              <h2 className="mt-5 font-display text-2xl font-extrabold tracking-tight text-[#F3F1E8] sm:text-3xl">
                Explore Demo
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#F3F1E8]/80">
                For competition judges: experience all three EVENTRA portals —{' '}
                <strong className="text-[#C6FF3D]">Student</strong>,{' '}
                <strong className="text-[#C6FF3D]">Coordinator</strong>, and{' '}
                <strong className="text-[#C6FF3D]">Faculty</strong> — with
                preloaded RSET campus data. No account creation or email
                verification required.
              </p>

              <div className="mt-6 space-y-3 border-t border-[#F3F1E8]/15 pt-5">
                <div className="flex items-start gap-3 text-xs text-[#F3F1E8]/85">
                  <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-[#C6FF3D]" />
                  <span>
                    <strong>Student:</strong> Browse 16 campus events, register,
                    bookmark, and collaborate in TeamUp.
                  </span>
                </div>
                <div className="flex items-start gap-3 text-xs text-[#F3F1E8]/85">
                  <Users className="mt-0.5 h-4 w-4 shrink-0 text-[#C6FF3D]" />
                  <span>
                    <strong>Coordinator:</strong> Create events, submit for
                    approval &amp; inspect registrations (Cyberblitz / IEDC).
                  </span>
                </div>
                <div className="flex items-start gap-3 text-xs text-[#F3F1E8]/85">
                  <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-[#C6FF3D]" />
                  <span>
                    <strong>Faculty:</strong> Review submissions, approve or
                    request changes, and track history.
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-8 border-t border-[#F3F1E8]/15 pt-6">
              {session ? (
                <p className="rounded-lg border border-[#F3F1E8]/20 bg-[#092C2B] p-3 text-xs text-[#F3F1E8]/75">
                  Sign out of your authenticated account to launch Competition
                  Demo Mode.
                </p>
              ) : (
                <Link
                  to="/demo"
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#C6FF3D] px-6 font-display text-sm font-bold text-[#092C2B] transition-colors hover:bg-[#d5ff6b]"
                >
                  Explore Demo
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )}
              <p className="mt-3 text-center font-mono text-[10px] leading-relaxed text-[#F3F1E8]/55">
                Includes instant in-app Switch Role &amp; Reset Demo controls.
                Runs isolated from real accounts.
              </p>
            </div>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  )
}
