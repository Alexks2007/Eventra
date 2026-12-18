import { ShieldCheck, User as UserIcon } from 'lucide-react'
import { useState } from 'react'
import { Footer } from '../components/layout/Footer'
import { Navbar } from '../components/layout/Navbar'
import { Button } from '../components/ui/Button'
import { ErrorBanner } from '../components/ui/StateViews'
import { useAuth } from '../context/useAuth'
import { updateProfile } from '../services/profile'

function ProfileEditorForm({
  userId,
  initialFullName,
  initialStudentId,
  initialDepartment,
  initialSemester,
  onSaved,
}: {
  userId: string
  initialFullName: string
  initialStudentId: string
  initialDepartment: string
  initialSemester: string
  onSaved: () => Promise<void>
}) {
  const [fullName, setFullName] = useState(initialFullName)
  const [studentIdCode, setStudentIdCode] = useState(initialStudentId)
  const [department, setDepartment] = useState(initialDepartment)
  const [semester, setSemester] = useState(initialSemester)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [savedMsg, setSavedMsg] = useState('')

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSavedMsg('')
    if (!fullName.trim()) {
      setError('Full name is required.')
      return
    }
    setSaving(true)
    try {
      await updateProfile(userId, {
        full_name: fullName,
        student_id_code: studentIdCode || null,
        department: department || null,
        semester: semester || null,
      })
      await onSaved()
      setSavedMsg('Profile updated successfully.')
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to update profile.',
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      {error && (
        <div className="mt-5">
          <ErrorBanner message={error} />
        </div>
      )}

      {savedMsg && (
        <div className="mt-5 border border-[#092C2B]/25 bg-[#C6FF3D]/35 px-4 py-3 text-sm font-semibold text-[#092C2B]">
          {savedMsg}
        </div>
      )}

      <form onSubmit={handleSave} className="mt-6 space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#092C2B]">
              Full Name *
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1.5 h-10 w-full border border-[#092C2B]/25 bg-white px-3 text-sm text-[#092C2B] focus:border-[#092C2B] focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#092C2B]">
              Student / Staff ID
            </label>
            <input
              type="text"
              value={studentIdCode}
              onChange={(e) => setStudentIdCode(e.target.value)}
              placeholder="e.g., RSET24CS042"
              className="mt-1.5 h-10 w-full border border-[#092C2B]/25 bg-white px-3 text-sm text-[#092C2B] focus:border-[#092C2B] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#092C2B]">
              Department
            </label>
            <input
              type="text"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              placeholder="e.g., CSE, ECE, IT, EEE"
              className="mt-1.5 h-10 w-full border border-[#092C2B]/25 bg-white px-3 text-sm text-[#092C2B] focus:border-[#092C2B] focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#092C2B]">
              Semester
            </label>
            <input
              type="text"
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
              placeholder="e.g., S6"
              className="mt-1.5 h-10 w-full border border-[#092C2B]/25 bg-white px-3 text-sm text-[#092C2B] focus:border-[#092C2B] focus:outline-none"
            />
          </div>
        </div>

        <div className="pt-2">
          <Button type="submit" variant="teal" size="md" disabled={saving}>
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </form>
    </>
  )
}

export function ProfilePage() {
  const { user, profile, assignedOrganisation, refreshProfile } = useAuth()

  return (
    <div className="flex min-h-screen flex-col bg-[#F3F1E8] text-[#092C2B]">
      <Navbar />

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="border-2 border-[#092C2B] bg-[#FAF9F4] p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#092C2B]/15 pb-5">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center bg-[#092C2B] text-[#C6FF3D]">
                <UserIcon className="h-5 w-5" />
              </span>
              <div>
                <h1 className="font-display text-2xl font-extrabold text-[#092C2B]">
                  Account &amp; Profile
                </h1>
                <p className="font-mono text-xs text-[#092C2B]/70">
                  {profile?.email}
                </p>
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 bg-[#092C2B] px-3 py-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#C6FF3D]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Role: {profile?.role ?? 'student'}
            </span>
          </div>

          {assignedOrganisation && (
            <div className="mt-5 border border-[#092C2B]/20 bg-[#C6FF3D]/25 px-4 py-3 text-sm text-[#092C2B]">
              Assigned Organisation:{' '}
              <strong>
                {assignedOrganisation.name}
                {assignedOrganisation.department
                  ? ` (${assignedOrganisation.department})`
                  : ''}
              </strong>
            </div>
          )}

          {user && (
            <ProfileEditorForm
              key={`${user.id}-${profile?.updated_at ?? 'init'}`}
              userId={user.id}
              initialFullName={profile?.full_name ?? ''}
              initialStudentId={profile?.student_id_code ?? ''}
              initialDepartment={profile?.department ?? ''}
              initialSemester={profile?.semester ?? ''}
              onSaved={refreshProfile}
            />
          )}
        </div>
      </main>

      <Footer />
    </div>
  )
}
