import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  MapPin,
  MessageSquare,
  Phone,
  User,
  XCircle,
} from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Footer } from '../components/layout/Footer'
import { Navbar } from '../components/layout/Navbar'
import { Button, LinkButton } from '../components/ui/Button'
import { EventImage } from '../components/ui/EventImage'
import {
  ConfirmDialog,
  EmptyState,
  ErrorBanner,
  SkeletonCardGrid,
} from '../components/ui/StateViews'
import { useAuth } from '../context/useAuth'
import {
  EVENT_STATUS_LABELS,
  formatDateTime,
  formatEventDate,
  formatTime,
  getEventVenueName,
  getEventVenueSubline,
  toCallableTelHref,
} from '../lib/formatters'
import { subscribeDemoStore } from '../services/demoStore'
import {
  fetchEventApprovals,
  fetchOrganisationApprovalHistory,
  fetchOrganisationEvents,
  reviewEventSubmission,
} from '../services/events'
import type { EventApprovalRecord, EventRecord } from '../types/database'

export type FacultyView = 'dashboard' | 'pending' | 'reviewed' | 'history'

export function FacultyDashboardPage({
  view = 'dashboard',
}: {
  view?: FacultyView
}) {
  const { user, assignedOrganisation, refreshNotifications } = useAuth()
  const [events, setEvents] = useState<EventRecord[]>([])
  const [historyLog, setHistoryLog] = useState<
    (EventApprovalRecord & { event_title?: string; coordinator_name?: string })[]
  >([])
  const [selectedEvent, setSelectedEvent] = useState<EventRecord | null>(null)
  const [eventApprovals, setEventApprovals] = useState<EventApprovalRecord[]>(
    [],
  )
  const [feedback, setFeedback] = useState('')
  const [rejectionHelperVisible, setRejectionHelperVisible] = useState(false)
  const feedbackRef = useRef<HTMLTextAreaElement | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [pendingConfirm, setPendingConfirm] = useState<
    'approved' | 'changes_requested' | 'rejected' | null
  >(null)
  const [error, setError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  const loadEvents = useCallback(async () => {
    if (!assignedOrganisation) {
      setLoading(false)
      return
    }
    setError('')
    try {
      const [list, fullHistory] = await Promise.all([
        fetchOrganisationEvents(assignedOrganisation.id),
        fetchOrganisationApprovalHistory(assignedOrganisation.id),
      ])
      setEvents(list)
      setHistoryLog(fullHistory)
      setSelectedEvent((prev) =>
        prev ? list.find((e) => e.id === prev.id) ?? null : null,
      )
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load submissions.',
      )
    } finally {
      setLoading(false)
    }
  }, [assignedOrganisation])

  useEffect(() => {
    let active = true
    Promise.resolve().then(() => {
      if (active) void loadEvents()
    })
    const unsub = subscribeDemoStore(() => {
      if (active) void loadEvents()
    })
    return () => {
      active = false
      unsub()
    }
  }, [loadEvents])

  const selectSubmission = async (ev: EventRecord) => {
    setSelectedEvent(ev)
    setFeedback('')
    setRejectionHelperVisible(false)
    setError('')
    setSuccessMsg('')
    try {
      setEventApprovals(await fetchEventApprovals(ev.id))
    } catch {
      setEventApprovals([])
    }
  }

  const requestDecision = (
    decision: 'approved' | 'changes_requested' | 'rejected',
  ) => {
    setError('')
    if (decision === 'rejected' && !feedback.trim()) {
      setRejectionHelperVisible(true)
      feedbackRef.current?.focus()
      return
    }
    if (decision === 'changes_requested' && !feedback.trim()) {
      setRejectionHelperVisible(false)
      setError(
        'Feedback is required before requesting changes or rejecting an event.',
      )
      return
    }
    setRejectionHelperVisible(false)
    setPendingConfirm(decision)
  }

  const executeDecision = async () => {
    if (!selectedEvent || !pendingConfirm) return
    setSubmitting(true)
    setError('')
    try {
      await reviewEventSubmission(
        selectedEvent.id,
        pendingConfirm,
        feedback,
        user?.id,
      )
      const label =
        pendingConfirm === 'approved'
          ? 'Event approved and published to public Discover.'
          : pendingConfirm === 'changes_requested'
            ? 'Changes requested. Coordinator has been notified.'
            : 'Event rejected with feedback.'
      setPendingConfirm(null)
      setFeedback('')
      setRejectionHelperVisible(false)
      setSuccessMsg(label)
      await Promise.all([loadEvents(), refreshNotifications()])
      setEventApprovals(await fetchEventApprovals(selectedEvent.id))
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not record faculty review.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  const pendingEvents = events.filter((e) => e.status === 'pending_approval')
  const approvedEvents = events.filter(
    (e) => e.status === 'published' || e.status === 'approved',
  )
  const rejectedEvents = events.filter((e) => e.status === 'rejected')
  const changesRequestedEvents = events.filter(
    (e) => e.status === 'changes_requested',
  )
  const reviewedEvents = events.filter(
    (e) =>
      e.status === 'published' ||
      e.status === 'approved' ||
      e.status === 'rejected' ||
      e.status === 'changes_requested',
  )

  const listToDisplay =
    view === 'pending'
      ? pendingEvents
      : view === 'reviewed'
        ? reviewedEvents
        : pendingEvents

  return (
    <div className="flex min-h-screen flex-col bg-[#F3F1E8] text-[#092C2B]">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        {!assignedOrganisation ? (
          <EmptyState
            title="No Organisation Assigned"
            description="Your faculty account is not linked to an organisation yet."
          />
        ) : (
          <>
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#092C2B]/15 pb-6">
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#092C2B]/65">
                  Faculty Portal • Assigned Organisation:{' '}
                  {assignedOrganisation.name}
                  {assignedOrganisation.department
                    ? ` (${assignedOrganisation.department})`
                    : ''}
                </p>
                <h1 className="mt-1 font-display text-3xl font-extrabold text-[#092C2B]">
                  {view === 'pending'
                    ? 'Pending Approvals'
                    : view === 'reviewed'
                      ? 'Reviewed Events'
                      : view === 'history'
                        ? 'Approval History'
                        : 'Faculty Dashboard'}
                </h1>
              </div>

              {view === 'dashboard' && (
                <LinkButton to="/faculty/pending" variant="lime" size="md">
                  Review Pending ({pendingEvents.length})
                </LinkButton>
              )}
            </div>

            {error && (
              <div className="mt-6">
                <ErrorBanner message={error} onRetry={loadEvents} />
              </div>
            )}

            {successMsg && (
              <div className="mt-6 border border-[#092C2B]/25 bg-[#C6FF3D]/35 px-4 py-3 text-sm font-semibold text-[#092C2B]">
                {successMsg}
              </div>
            )}

            {/* DASHBOARD KPI CARDS */}
            {view === 'dashboard' && (
              <>
                <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
                  <div className="border border-[#092C2B] bg-[#092C2B] p-5 text-[#F3F1E8]">
                    <p className="font-mono text-[10px] uppercase text-[#C6FF3D]">
                      Pending Approvals
                    </p>
                    <p className="mt-1 font-display text-3xl font-extrabold">
                      {pendingEvents.length}
                    </p>
                  </div>
                  <div className="border border-[#092C2B]/20 bg-[#C6FF3D]/35 p-5">
                    <p className="font-mono text-[10px] uppercase text-[#092C2B]">
                      Approved / Live
                    </p>
                    <p className="mt-1 font-display text-3xl font-extrabold">
                      {approvedEvents.length}
                    </p>
                  </div>
                  <div className="border border-[#092C2B]/20 bg-[#FAF9F4] p-5">
                    <p className="font-mono text-[10px] uppercase text-[#092C2B]/65">
                      Changes Requested
                    </p>
                    <p className="mt-1 font-display text-3xl font-extrabold">
                      {changesRequestedEvents.length}
                    </p>
                  </div>
                  <div className="border border-[#092C2B]/20 bg-[#FAF9F4] p-5">
                    <p className="font-mono text-[10px] uppercase text-[#092C2B]/65">
                      Rejected
                    </p>
                    <p className="mt-1 font-display text-3xl font-extrabold">
                      {rejectedEvents.length}
                    </p>
                  </div>
                </div>

                <div className="mt-8">
                  <h2 className="font-display text-xl font-extrabold">
                    Recently Reviewed Events
                  </h2>
                  <div className="mt-4 space-y-3">
                    {historyLog.length > 0 ? (
                      historyLog.slice(0, 5).map((item) => (
                        <div
                          key={item.id}
                          className="flex flex-wrap items-center justify-between gap-3 border border-[#092C2B]/15 bg-[#FAF9F4] p-4"
                        >
                          <div>
                            <p className="font-display text-sm font-bold text-[#092C2B]">
                              {item.event_title ?? 'Event'}
                            </p>
                            {item.feedback && (
                              <p className="mt-0.5 text-xs text-[#092C2B]/75">
                                {item.feedback}
                              </p>
                            )}
                          </div>
                          <div className="flex items-center gap-3 font-mono text-xs">
                            <span className="bg-[#092C2B] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#C6FF3D]">
                              {item.decision.replace('_', ' ')}
                            </span>
                            <span className="text-[#092C2B]/65">
                              {formatDateTime(item.created_at)}
                            </span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <EmptyState
                        title="No reviews recorded yet"
                        description="Review pending event submissions from your assigned organisation."
                      />
                    )}
                  </div>
                </div>
              </>
            )}

            {/* PENDING OR REVIEWED SPLIT QUEUE */}
            {(view === 'pending' || view === 'reviewed') && (
              <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="space-y-3 lg:col-span-5">
                  {loading ? (
                    <SkeletonCardGrid count={2} />
                  ) : listToDisplay.length > 0 ? (
                    listToDisplay.map((ev) => (
                      <button
                        key={ev.id}
                        type="button"
                        onClick={() => selectSubmission(ev)}
                        className={`w-full cursor-pointer border p-4 text-left transition-colors ${
                          selectedEvent?.id === ev.id
                            ? 'border-[#092C2B] bg-[#092C2B] text-[#F3F1E8]'
                            : 'border-[#092C2B]/20 bg-[#FAF9F4] text-[#092C2B] hover:border-[#092C2B]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[10px] font-semibold uppercase tracking-wider opacity-75">
                            {ev.category}
                          </span>
                          <span className="bg-[#C6FF3D] px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[#092C2B]">
                            {EVENT_STATUS_LABELS[ev.status]}
                          </span>
                        </div>
                        <h2 className="mt-2 font-display text-base font-bold">
                          {ev.title}
                        </h2>
                        <p className="mt-1 font-mono text-xs opacity-75">
                          Coordinator: {ev.created_by_name ?? 'Assigned Coordinator'}
                        </p>
                        <p className="mt-1 font-mono text-xs opacity-75">
                          {formatEventDate(ev.event_date)} •{' '}
                          {getEventVenueName(ev)}
                        </p>
                      </button>
                    ))
                  ) : (
                    <EmptyState
                      title={
                        view === 'pending'
                          ? 'No pending submissions'
                          : 'No reviewed events yet'
                      }
                      description={`Submissions from ${assignedOrganisation.name} will appear here.`}
                    />
                  )}
                </div>

                <div className="lg:col-span-7">
                  {selectedEvent ? (
                    <div className="overflow-hidden border-2 border-[#092C2B] bg-[#FAF9F4]">
                      <div className="aspect-[16/7] w-full border-b border-[#092C2B]/15">
                        <EventImage
                          src={selectedEvent.poster_url}
                          alt={selectedEvent.title}
                          category={selectedEvent.category}
                        />
                      </div>

                      <div className="p-6">
                        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-[#092C2B]/70">
                          <span>
                            {assignedOrganisation.name} •{' '}
                            {EVENT_STATUS_LABELS[selectedEvent.status]}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <User className="h-3.5 w-3.5" />
                            Coordinator:{' '}
                            {selectedEvent.created_by_name ?? 'Coordinator'}
                          </span>
                        </div>

                        <h2 className="mt-2 font-display text-2xl font-extrabold text-[#092C2B]">
                          {selectedEvent.title}
                        </h2>

                        <p className="mt-3 text-sm leading-relaxed text-[#092C2B]/80">
                          {selectedEvent.description}
                        </p>

                        <div className="mt-5 grid grid-cols-1 gap-3 border border-[#092C2B]/15 bg-[#F3F1E8] p-4 sm:grid-cols-2">
                          <div className="flex items-center gap-2 text-xs font-semibold">
                            <Calendar className="h-4 w-4" />
                            {formatEventDate(selectedEvent.event_date)} (
                            {formatTime(selectedEvent.start_time)}–
                            {formatTime(selectedEvent.end_time)})
                          </div>
                          <div className="flex items-start gap-2 text-xs font-semibold">
                            <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
                            <div>
                              <span>{getEventVenueName(selectedEvent)}</span>
                              {getEventVenueSubline(selectedEvent) && (
                                <span className="block font-normal text-[#092C2B]/70">
                                  {getEventVenueSubline(selectedEvent)}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <p className="mt-3 font-mono text-xs text-[#092C2B]/75">
                          Registration:{' '}
                          {selectedEvent.registration_method === 'external'
                            ? `External URL (${selectedEvent.external_registration_url})`
                            : `Platform (${selectedEvent.max_participants} max)`}
                          {selectedEvent.teamup_enabled
                            ? ` • TeamUp (${selectedEvent.min_team_size}–${selectedEvent.max_team_size})`
                            : ''}
                        </p>

                        {/* Event Contact Review */}
                        <div className="mt-4 border border-[#092C2B]/15 bg-[#F3F1E8] p-3.5">
                          <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#092C2B]/70">
                            Event Contact (Verified for Publication Upon Approval)
                          </p>
                          <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#092C2B]">
                            <span className="font-semibold">
                              {selectedEvent.contact_person_name ||
                                'Not specified'}
                            </span>
                            {selectedEvent.contact_phone ? (
                              (() => {
                                const telHref = toCallableTelHref(
                                  selectedEvent.contact_phone,
                                  selectedEvent.is_demo_contact,
                                )
                                return telHref ? (
                                  <a
                                    href={telHref}
                                    className="inline-flex items-center gap-1.5 font-mono font-semibold text-[#092C2B] underline underline-offset-2 hover:text-[#315453]"
                                  >
                                    <Phone className="h-3.5 w-3.5" />
                                    {selectedEvent.contact_phone}
                                  </a>
                                ) : (
                                  <span className="inline-flex items-center gap-1.5 font-mono text-[#092C2B]/80">
                                    <Phone className="h-3.5 w-3.5" />
                                    {selectedEvent.contact_phone}
                                    {selectedEvent.is_demo_contact && (
                                      <span className="bg-[#092C2B]/10 px-1.5 py-0.5 text-[9px] uppercase">
                                        Demo placeholder
                                      </span>
                                    )}
                                  </span>
                                )
                              })()
                            ) : (
                              <span className="font-mono text-[#092C2B]/60">
                                No phone provided
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="mt-6 border-t border-[#092C2B]/15 pt-5">
                          <div className="flex items-center justify-between gap-2">
                            <label
                              htmlFor="faculty-feedback-textarea"
                              className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#092C2B]"
                            >
                              Faculty Feedback / Rejection Reason
                            </label>
                            {rejectionHelperVisible && !feedback.trim() && (
                              <span className="bg-[#C6FF3D] px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-[#092C2B]">
                                Required for rejection
                              </span>
                            )}
                          </div>
                          <textarea
                            id="faculty-feedback-textarea"
                            ref={feedbackRef}
                            rows={3}
                            value={feedback}
                            onChange={(e) => {
                              const next = e.target.value
                              setFeedback(next)
                              if (next.trim().length > 0 && rejectionHelperVisible) {
                                setRejectionHelperVisible(false)
                              }
                            }}
                            aria-describedby={
                              rejectionHelperVisible && !feedback.trim()
                                ? 'faculty-rejection-helper'
                                : undefined
                            }
                            placeholder="Optional for approval; mandatory when requesting changes or rejecting..."
                            className={`mt-2 w-full bg-white p-3 text-sm text-[#092C2B] transition-all focus:outline-none ${
                              rejectionHelperVisible && !feedback.trim()
                                ? 'border-2 border-[#092C2B] ring-2 ring-[#C6FF3D]'
                                : 'border border-[#092C2B]/25 focus:border-[#092C2B]'
                            }`}
                          />
                          {rejectionHelperVisible && !feedback.trim() && (
                            <p
                              id="faculty-rejection-helper"
                              role="status"
                              className="mt-2 inline-flex items-center gap-1.5 rounded border border-[#092C2B]/20 bg-[#F3F1E8] px-2.5 py-1.5 text-xs font-medium text-[#092C2B]"
                            >
                              <AlertCircle className="h-3.5 w-3.5 shrink-0 text-[#092C2B]" />
                              <span>Please write the reason for rejection.</span>
                            </p>
                          )}

                          <div className="mt-4 flex flex-wrap gap-2.5">
                            <Button
                              variant="lime"
                              size="md"
                              disabled={submitting}
                              onClick={() => requestDecision('approved')}
                            >
                              <CheckCircle2 className="h-4 w-4" />
                              Approve Event
                            </Button>
                            <Button
                              variant="teal"
                              size="md"
                              disabled={submitting}
                              onClick={() =>
                                requestDecision('changes_requested')
                              }
                            >
                              <MessageSquare className="h-4 w-4 text-[#C6FF3D]" />
                              Request Changes
                            </Button>
                            <Button
                              variant="danger"
                              size="md"
                              disabled={submitting}
                              onClick={() => requestDecision('rejected')}
                            >
                              <XCircle className="h-4 w-4" />
                              Reject Event
                            </Button>
                          </div>
                        </div>

                        {eventApprovals.length > 0 && (
                          <div className="mt-6 border-t border-[#092C2B]/15 pt-5">
                            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#092C2B]/65">
                              Submission Review Trail
                            </p>
                            <div className="mt-2.5 space-y-2">
                              {eventApprovals.map((a) => (
                                <div
                                  key={a.id}
                                  className="border border-[#092C2B]/12 bg-white p-3 text-xs"
                                >
                                  <div className="flex justify-between font-mono font-bold">
                                    <span>{a.decision.replace('_', ' ')}</span>
                                    <span>{formatDateTime(a.created_at)}</span>
                                  </div>
                                  {a.feedback && (
                                    <p className="mt-1 text-[#092C2B]/80">
                                      {a.feedback}
                                    </p>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <EmptyState
                      title="Select an event to inspect"
                      description="Choose a submission from the queue on the left to review poster, venue, registration details, and record your decision."
                    />
                  )}
                </div>
              </div>
            )}

            {/* APPROVAL HISTORY VIEW */}
            {view === 'history' && (
              <div className="mt-8">
                {historyLog.length > 0 ? (
                  <div className="overflow-x-auto border border-[#092C2B]/20 bg-[#FAF9F4]">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-[#092C2B]/15 bg-[#092C2B] font-mono text-[11px] uppercase tracking-wider text-[#C6FF3D]">
                        <tr>
                          <th className="px-4 py-3">Event Name</th>
                          <th className="px-4 py-3">Coordinator</th>
                          <th className="px-4 py-3">Decision</th>
                          <th className="px-4 py-3">Review Date</th>
                          <th className="px-4 py-3">Faculty Feedback</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#092C2B]/12">
                        {historyLog.map((item) => (
                          <tr key={item.id}>
                            <td className="px-4 py-3 font-bold text-[#092C2B]">
                              {item.event_title ?? 'Event'}
                            </td>
                            <td className="px-4 py-3 text-xs text-[#092C2B]/80">
                              {item.coordinator_name ?? 'Coordinator'}
                            </td>
                            <td className="px-4 py-3">
                              <span className="bg-[#092C2B] px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[#C6FF3D]">
                                {item.decision.replace('_', ' ')}
                              </span>
                            </td>
                            <td className="px-4 py-3 font-mono text-xs text-[#092C2B]/70">
                              {formatDateTime(item.created_at)}
                            </td>
                            <td className="px-4 py-3 text-xs text-[#092C2B]/80">
                              {item.feedback || '—'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <EmptyState
                    title="No approval history yet"
                    description="Faculty decisions on event submissions will appear in this audit log."
                  />
                )}
              </div>
            )}
          </>
        )}
      </main>

      <ConfirmDialog
        open={Boolean(pendingConfirm)}
        title={
          pendingConfirm === 'approved'
            ? `Approve & Publish "${selectedEvent?.title}"?`
            : pendingConfirm === 'changes_requested'
              ? `Request Changes for "${selectedEvent?.title}"?`
              : `Reject "${selectedEvent?.title}"?`
        }
        description={
          pendingConfirm === 'approved'
            ? 'Approved events become publicly visible immediately in Discover Events and Upcoming Events.'
            : pendingConfirm === 'changes_requested'
              ? 'The coordinator will receive your feedback and can edit and resubmit this event.'
              : 'The coordinator will be notified with your rejection reason and this event will remain hidden from public discovery.'
        }
        confirmLabel={
          pendingConfirm === 'approved'
            ? 'Approve & Publish'
            : pendingConfirm === 'changes_requested'
              ? 'Send Change Request'
              : 'Confirm Rejection'
        }
        confirmVariant={pendingConfirm === 'rejected' ? 'danger' : 'lime'}
        loading={submitting}
        onConfirm={executeDecision}
        onCancel={() => setPendingConfirm(null)}
      />

      <Footer />
    </div>
  )
}
