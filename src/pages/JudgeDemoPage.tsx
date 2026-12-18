import {
  ArrowRight,
  BookOpen,
  Check,
  GraduationCap,
  LockKeyhole,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Footer } from '../components/layout/Footer'
import { Navbar } from '../components/layout/Navbar'
import { BrandMark } from '../components/ui/BrandMark'
import { Button } from '../components/ui/Button'
import { ErrorBanner } from '../components/ui/StateViews'
import { useAuth } from '../context/useAuth'

export function JudgeDemoPage() {
  const {
    profile,
    assignedOrganisation,
    isJudgeDemo,
    session,
    enterJudgeDemo,
    resetDemoData,
  } = useAuth()
  const navigate = useNavigate()

  const [coordOrg, setCoordOrg] = useState<'cyberblitz' | 'iedc'>('cyberblitz')
  const [facultyOrg, setFacultyOrg] = useState<'cyberblitz' | 'iedc'>(
    'cyberblitz',
  )
  const [error, setError] = useState('')
  const [resetSuccess, setResetSuccess] = useState(false)
  const [busyEmail, setBusyEmail] = useState<string | null>(null)

  const handleEnterRole = async (accountEmail: string, redirectTo: string) => {
    setError('')
    setBusyEmail(accountEmail)
    try {
      await enterJudgeDemo(accountEmail)
      navigate(redirectTo)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not launch Competition Demo Mode.',
      )
    } finally {
      setBusyEmail(null)
    }
  }

  const handleResetDemo = () => {
    setError('')
    try {
      resetDemoData()
      setResetSuccess(true)
      window.setTimeout(() => setResetSuccess(false), 2500)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to reset demo dataset.',
      )
    }
  }

  const activeCoordEmail =
    coordOrg === 'cyberblitz'
      ? 'nandini.coord@rset.edu.in'
      : 'rohan.iedc@rset.edu.in'
  const activeFacultyEmail =
    facultyOrg === 'cyberblitz'
      ? 'faculty.cse@rset.edu.in'
      : 'faculty.iedc@rset.edu.in'

  return (
    <div className="flex min-h-screen flex-col bg-[#092C2B] text-[#F3F1E8]">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        {/* Competition Demo Masthead */}
        <div className="border border-[#F3F1E8]/18 bg-[#061F1E] p-6 sm:p-8 lg:p-10">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 bg-[#C6FF3D] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#092C2B]">
                  <Sparkles className="h-3.5 w-3.5" />
                  Competition Demo Mode
                </span>
                <span className="inline-flex items-center gap-1.5 border border-[#F3F1E8]/20 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#F3F1E8]/80">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#C6FF3D]" />
                  Isolated Sandbox • No Production Writes
                </span>
              </div>

              <div className="mt-5">
                <BrandMark tone="dark" size="md" />
              </div>

              <h1 className="mt-4 font-display text-3xl font-extrabold leading-tight tracking-tight text-[#F3F1E8] sm:text-4xl">
                Judge Walkthrough: Three Campus Portals
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-[#F3F1E8]/80 sm:text-base">
                Experience EVENTRA from every perspective — Student discovery &amp;
                TeamUp, Coordinator event creation, and Faculty approval review —
                with realistic preloaded RSET data. Once inside, use{' '}
                <strong className="text-[#C6FF3D]">Switch Role</strong> in the top
                bar to move between portals without logging out.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button
                type="button"
                variant="outline-light"
                size="md"
                onClick={handleResetDemo}
                disabled={Boolean(session)}
              >
                <RotateCcw className="h-4 w-4 text-[#C6FF3D]" />
                {resetSuccess ? 'Demo Data Reset ✓' : 'Reset Demo'}
              </Button>
              <Link
                to="/login"
                className="inline-flex h-10 items-center gap-2 border border-[#F3F1E8]/25 px-4 font-mono text-xs font-semibold uppercase tracking-wider text-[#F3F1E8] transition-colors hover:border-[#C6FF3D] hover:text-[#C6FF3D]"
              >
                Normal Login
              </Link>
            </div>
          </div>

          {isJudgeDemo && profile && (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#F3F1E8]/15 pt-4 text-xs">
              <span className="font-mono text-[#F3F1E8]/85">
                Currently active demo session:{' '}
                <strong className="text-[#C6FF3D]">
                  {profile.role.toUpperCase()}
                  {assignedOrganisation ? ` • ${assignedOrganisation.name}` : ''}
                </strong>{' '}
                ({profile.full_name})
              </span>
              <Link
                to={
                  profile.role === 'coordinator'
                    ? '/coordinator/events'
                    : profile.role === 'faculty'
                      ? '/faculty/pending'
                      : '/student'
                }
                className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-[#C6FF3D] hover:underline"
              >
                Resume Active Dashboard
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
        </div>

        {session && (
          <div className="mt-6">
            <ErrorBanner message="You are currently signed in with a production account. Sign out first before launching Competition Demo Mode." />
          </div>
        )}

        {error && (
          <div className="mt-6">
            <ErrorBanner message={error} />
          </div>
        )}

        {/* Three Role Entry Points */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* 1. STUDENT DEMO */}
          <article className="flex flex-col justify-between rounded-2xl border border-[#F3F1E8]/15 bg-[#F3F1E8] p-6 text-[#092C2B] shadow-lg sm:p-7">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#092C2B] text-[#C6FF3D]">
                  <GraduationCap className="h-5 w-5" />
                </span>
                <span className="rounded-md bg-[#092C2B]/10 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#092C2B]">
                  Student Portal
                </span>
              </div>

              <h2 className="mt-5 font-display text-2xl font-extrabold text-[#092C2B]">
                Student
              </h2>
              <p className="mt-1 font-mono text-xs font-semibold text-[#092C2B]/75">
                Aarav Menon (CSE • S6) &amp; Meera Nair (ECE • S6)
              </p>
              <p className="mt-0.5 truncate font-mono text-[11px] text-[#092C2B]/55">
                Two student accounts for live TeamUp squad &amp; join flows
              </p>

              <ul className="mt-5 space-y-2.5 border-t border-[#092C2B]/12 pt-5 text-sm text-[#092C2B]/85">
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#092C2B]" />
                  <span>Browse, search &amp; filter all 16 campus events</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#092C2B]" />
                  <span>
                    Aarav sends TeamUp requests; Meera reviews &amp; accepts
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#092C2B]" />
                  <span>Switch live between Aarav &amp; Meera in TeamUp</span>
                </li>
              </ul>
            </div>

            <div className="mt-7 space-y-2.5 pt-2">
              <Button
                type="button"
                variant="lime"
                size="lg"
                disabled={Boolean(session) || busyEmail !== null}
                onClick={() =>
                  handleEnterRole('aarav.student@rset.edu.in', '/student')
                }
                className="w-full rounded-lg"
              >
                {busyEmail === 'aarav.student@rset.edu.in'
                  ? 'Entering Demo...'
                  : 'Enter as Aarav — Student'}
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="outline-dark"
                size="md"
                disabled={Boolean(session) || busyEmail !== null}
                onClick={() =>
                  handleEnterRole('meera.student@rset.edu.in', '/teamup')
                }
                className="w-full rounded-lg"
              >
                {busyEmail === 'meera.student@rset.edu.in'
                  ? 'Entering Demo...'
                  : 'Enter as Meera — Student'}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </article>

          {/* 2. COORDINATOR DEMO (ORG ISOLATED: CYBERBLITZ / IEDC) */}
          <article className="flex flex-col justify-between rounded-2xl border border-[#F3F1E8]/15 bg-[#F3F1E8] p-6 text-[#092C2B] shadow-lg sm:p-7">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#092C2B] text-[#C6FF3D]">
                  <Users className="h-5 w-5" />
                </span>
                <span className="rounded-md bg-[#092C2B]/10 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#092C2B]">
                  Coordinator Portal
                </span>
              </div>

              <h2 className="mt-5 font-display text-2xl font-extrabold text-[#092C2B]">
                Coordinator
              </h2>
              <p className="mt-1 text-xs text-[#092C2B]/70">
                Select an organization to verify organization-level isolation:
              </p>

              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setCoordOrg('cyberblitz')}
                  className={`cursor-pointer rounded-lg border px-3 py-2 text-left transition-colors ${
                    coordOrg === 'cyberblitz'
                      ? 'border-[#092C2B] bg-[#092C2B] text-[#F3F1E8] ring-2 ring-[#C6FF3D]'
                      : 'border-[#092C2B]/20 bg-white text-[#092C2B] hover:border-[#092C2B]/50'
                  }`}
                >
                  <span className="block font-display text-xs font-bold">
                    Cyberblitz (CSE)
                  </span>
                  <span
                    className={`block truncate text-[10px] ${
                      coordOrg === 'cyberblitz'
                        ? 'text-[#C6FF3D]'
                        : 'text-[#092C2B]/60'
                    }`}
                  >
                    Nandini Nair
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setCoordOrg('iedc')}
                  className={`cursor-pointer rounded-lg border px-3 py-2 text-left transition-colors ${
                    coordOrg === 'iedc'
                      ? 'border-[#092C2B] bg-[#092C2B] text-[#F3F1E8] ring-2 ring-[#C6FF3D]'
                      : 'border-[#092C2B]/20 bg-white text-[#092C2B] hover:border-[#092C2B]/50'
                  }`}
                >
                  <span className="block font-display text-xs font-bold">
                    IEDC
                  </span>
                  <span
                    className={`block truncate text-[10px] ${
                      coordOrg === 'iedc' ? 'text-[#C6FF3D]' : 'text-[#092C2B]/60'
                    }`}
                  >
                    Rohan Varma
                  </span>
                </button>
              </div>

              <p className="mt-2 truncate font-mono text-[11px] text-[#092C2B]/55">
                {activeCoordEmail}
              </p>

              <ul className="mt-4 space-y-2.5 border-t border-[#092C2B]/12 pt-4 text-sm text-[#092C2B]/85">
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#092C2B]" />
                  <span>Create &amp; edit events with venue conflict checks</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#092C2B]" />
                  <span>Submit drafts to assigned organization faculty</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#092C2B]" />
                  <span>View registrations, participants &amp; TeamUp squads</span>
                </li>
              </ul>
            </div>

            <div className="mt-7 pt-2">
              <Button
                type="button"
                variant="lime"
                size="lg"
                disabled={Boolean(session) || busyEmail !== null}
                onClick={() =>
                  handleEnterRole(activeCoordEmail, '/coordinator/events')
                }
                className="w-full rounded-lg"
              >
                {busyEmail === activeCoordEmail
                  ? 'Entering Demo...'
                  : `Enter as Coordinator (${coordOrg === 'cyberblitz' ? 'Cyberblitz' : 'IEDC'})`}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </article>

          {/* 3. FACULTY DEMO (ORG ISOLATED: CSE/CYBERBLITZ / IEDC) */}
          <article className="flex flex-col justify-between rounded-2xl border border-[#F3F1E8]/15 bg-[#F3F1E8] p-6 text-[#092C2B] shadow-lg sm:p-7">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#092C2B] text-[#C6FF3D]">
                  <BookOpen className="h-5 w-5" />
                </span>
                <span className="rounded-md bg-[#092C2B]/10 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#092C2B]">
                  Faculty Portal
                </span>
              </div>

              <h2 className="mt-5 font-display text-2xl font-extrabold text-[#092C2B]">
                Faculty
              </h2>
              <p className="mt-1 text-xs text-[#092C2B]/70">
                Select assigned organization to review its submission queue:
              </p>

              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setFacultyOrg('cyberblitz')}
                  className={`cursor-pointer rounded-lg border px-3 py-2 text-left transition-colors ${
                    facultyOrg === 'cyberblitz'
                      ? 'border-[#092C2B] bg-[#092C2B] text-[#F3F1E8] ring-2 ring-[#C6FF3D]'
                      : 'border-[#092C2B]/20 bg-white text-[#092C2B] hover:border-[#092C2B]/50'
                  }`}
                >
                  <span className="block font-display text-xs font-bold">
                    CSE (Cyberblitz)
                  </span>
                  <span
                    className={`block truncate text-[10px] ${
                      facultyOrg === 'cyberblitz'
                        ? 'text-[#C6FF3D]'
                        : 'text-[#092C2B]/60'
                    }`}
                  >
                    Dr. Rajeshwari M.
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setFacultyOrg('iedc')}
                  className={`cursor-pointer rounded-lg border px-3 py-2 text-left transition-colors ${
                    facultyOrg === 'iedc'
                      ? 'border-[#092C2B] bg-[#092C2B] text-[#F3F1E8] ring-2 ring-[#C6FF3D]'
                      : 'border-[#092C2B]/20 bg-white text-[#092C2B] hover:border-[#092C2B]/50'
                  }`}
                >
                  <span className="block font-display text-xs font-bold">
                    IEDC
                  </span>
                  <span
                    className={`block truncate text-[10px] ${
                      facultyOrg === 'iedc'
                        ? 'text-[#C6FF3D]'
                        : 'text-[#092C2B]/60'
                    }`}
                  >
                    Prof. Meera T.
                  </span>
                </button>
              </div>

              <p className="mt-2 truncate font-mono text-[11px] text-[#092C2B]/55">
                {activeFacultyEmail}
              </p>

              <ul className="mt-4 space-y-2.5 border-t border-[#092C2B]/12 pt-4 text-sm text-[#092C2B]/85">
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#092C2B]" />
                  <span>Inspect pending submissions &amp; event posters</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#092C2B]" />
                  <span>Approve, request revisions, or reject with reason</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#092C2B]" />
                  <span>Publish approved events to Discover &amp; view history</span>
                </li>
              </ul>
            </div>

            <div className="mt-7 pt-2">
              <Button
                type="button"
                variant="lime"
                size="lg"
                disabled={Boolean(session) || busyEmail !== null}
                onClick={() =>
                  handleEnterRole(activeFacultyEmail, '/faculty/pending')
                }
                className="w-full rounded-lg"
              >
                {busyEmail === activeFacultyEmail
                  ? 'Entering Demo...'
                  : `Enter as Faculty (${facultyOrg === 'cyberblitz' ? 'CSE' : 'IEDC'})`}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </article>
        </div>

        {/* Demo Safety Notice */}
        <div className="mt-8 flex items-start gap-3 border border-[#F3F1E8]/15 bg-[#061F1E] p-4 text-xs text-[#F3F1E8]/75">
          <LockKeyhole className="mt-0.5 h-4 w-4 shrink-0 text-[#C6FF3D]" />
          <p>
            <strong className="text-[#F3F1E8]">Demo Safety Guarantee:</strong>{' '}
            Competition Demo Mode operates strictly in local session memory using
            preloaded demo accounts. Role switching never grants elevated
            permissions to real authenticated users and never modifies Supabase
            production tables or bypasses Row Level Security.
          </p>
        </div>
      </main>

      <Footer />
    </div>
  )
}
