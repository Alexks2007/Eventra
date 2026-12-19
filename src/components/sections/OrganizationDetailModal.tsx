import { Building2, Phone, Shield, UserCheck, Users, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect } from 'react'
import { toCallableTelHref } from '../../lib/formatters'
import type { Organization } from '../../types/organization'
import { Button, LinkButton } from '../ui/Button'

interface OrganizationDetailModalProps {
  organization: Organization | null
  onClose: () => void
}

export function OrganizationDetailModal({
  organization,
  onClose,
}: OrganizationDetailModalProps) {
  useEffect(() => {
    if (!organization) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [organization, onClose])

  return (
    <AnimatePresence>
      {organization && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#092C2B]/80 p-4 backdrop-blur-xs"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="organization-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-xl overflow-hidden border-2 border-[#092C2B] bg-[#F3F1E8] text-[#092C2B] shadow-2xl"
          >
            <div className="border-b border-[#092C2B]/20 bg-[#092C2B] p-6 text-[#F3F1E8]">
              <div className="flex items-start justify-between gap-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="bg-[#C6FF3D] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#092C2B]">
                    {organization.type}
                  </span>
                  {organization.department && (
                    <span className="inline-flex items-center gap-1 border border-[#F3F1E8]/25 bg-[#061F1E] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#F3F1E8]">
                      <Building2 className="h-3 w-3 text-[#C6FF3D]" />
                      {organization.department}
                    </span>
                  )}
                  <span className="border border-[#F3F1E8]/20 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#F3F1E8]/80">
                    {organization.status}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close organization details"
                  className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center border border-[#F3F1E8]/25 bg-[#061F1E] text-[#F3F1E8] transition-colors hover:bg-[#C6FF3D] hover:text-[#092C2B]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <h3
                id="organization-modal-title"
                className="mt-4 font-display text-2xl font-extrabold tracking-tight text-[#F3F1E8] sm:text-3xl"
              >
                {organization.name}
              </h3>

              <p className="mt-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#F3F1E8]/60">
                ID: {organization.id}
                {organization.department
                  ? ` • Department of ${organization.department}`
                  : ' • Campus-Wide Organization'}
              </p>
            </div>

            <div className="p-6">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#092C2B]/65">
                Faculty &amp; Coordinator Assignments
              </p>

              <div className="mt-3 space-y-3">
                <div className="border border-[#092C2B]/15 bg-[#FAF9F4] p-4">
                  <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#092C2B]">
                    <UserCheck className="h-4 w-4" />
                    <span>Assigned Faculty</span>
                  </div>

                  {organization.assignedFaculty ? (
                    <div className="mt-2.5">
                      <p className="font-display text-base font-bold text-[#092C2B]">
                        {organization.assignedFaculty.name}
                      </p>
                      {organization.assignedFaculty.email && (
                        <p className="mt-0.5 font-mono text-xs text-[#092C2B]/70">
                          {organization.assignedFaculty.email}
                        </p>
                      )}
                    </div>
                  ) : (
                    <p className="mt-2 text-sm text-[#092C2B]/65">
                      No faculty advisor assigned yet.
                    </p>
                  )}
                </div>

                <div className="border border-[#092C2B]/15 bg-[#FAF9F4] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#092C2B]">
                      <Users className="h-4 w-4" />
                      <span>Assigned Student Coordinator(s)</span>
                    </div>
                    <span className="font-mono text-[11px] font-semibold text-[#092C2B]/60">
                      {organization.assignedCoordinators.length}
                    </span>
                  </div>

                  {organization.assignedCoordinators.length > 0 ? (
                    <ul className="mt-3 space-y-2.5">
                      {organization.assignedCoordinators.map((coord) => {
                        const telHref = toCallableTelHref(
                          coord.phone,
                          coord.isDemoPhone,
                        )
                        return (
                          <li
                            key={coord.id}
                            className="flex flex-wrap items-center justify-between gap-2 border-t border-[#092C2B]/10 pt-2.5 text-sm"
                          >
                            <div>
                              <span className="font-semibold text-[#092C2B]">
                                {coord.name}
                              </span>
                              {coord.email && (
                                <p className="font-mono text-xs text-[#092C2B]/65">
                                  {coord.email}
                                </p>
                              )}
                            </div>
                            {coord.phone && (
                              <div className="flex items-center gap-1.5 font-mono text-xs text-[#092C2B]">
                                <Phone className="h-3.5 w-3.5 text-[#092C2B]/70" />
                                {telHref ? (
                                  <a
                                    href={telHref}
                                    className="font-medium underline decoration-[#092C2B]/35 underline-offset-2 hover:text-[#092C2B]/75"
                                  >
                                    {coord.phone}
                                  </a>
                                ) : (
                                  <span>{coord.phone}</span>
                                )}
                                {coord.isDemoPhone && (
                                  <span className="border border-[#092C2B]/20 bg-[#F3F1E8] px-1.5 py-0.5 text-[9px] uppercase tracking-wider text-[#092C2B]/70">
                                    Demo
                                  </span>
                                )}
                              </div>
                            )}
                          </li>
                        )
                      })}
                    </ul>
                  ) : (
                    <p className="mt-2 text-sm text-[#092C2B]/65">
                      No student coordinators assigned yet.
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-6 flex flex-col-reverse items-stretch justify-between gap-3 border-t border-[#092C2B]/15 pt-5 sm:flex-row sm:items-center">
                <span className="inline-flex items-center gap-1.5 text-xs text-[#092C2B]/70">
                  <Shield className="h-4 w-4 shrink-0 text-[#092C2B]" />
                  Faculty and coordinator assignments are managed per club each term.
                </span>

                <div className="flex items-center gap-2.5">
                  <Button variant="ghost" size="sm" onClick={onClose}>
                    Close
                  </Button>
                  <LinkButton
                    to={`/organisations/${organization.id}`}
                    variant="teal"
                    size="sm"
                  >
                    Full Page
                  </LinkButton>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
