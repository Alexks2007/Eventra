import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  Phone,
  Upload,
  X,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { validateIndianPhone } from '../../lib/formatters'
import {
  ALL_EVENT_CATEGORIES,
  createEvent,
  updateEvent,
  uploadEventPoster,
} from '../../services/events'
import {
  checkVenueAvailability,
  fetchVenues,
  type VenueConflict,
} from '../../services/venues'
import type {
  EventCategory,
  EventRecord,
  OrganisationRecord,
  RegistrationMethod,
  VenueRecord,
} from '../../types/database'
import { Button } from '../ui/Button'
import { EventImage } from '../ui/EventImage'
import { ErrorBanner } from '../ui/StateViews'

interface EventComposerModalProps {
  open: boolean
  inline?: boolean
  organisation: OrganisationRecord
  creatorId: string
  creatorName?: string
  editingEvent: EventRecord | null
  onClose: () => void
  onSaved: () => void
}

function computeDefaultDate(): string {
  const d = new Date()
  d.setDate(d.getDate() + 7)
  return d.toISOString().slice(0, 10)
}

export function EventComposerModal({
  open,
  inline = false,
  organisation,
  creatorId,
  creatorName,
  editingEvent,
  onClose,
  onSaved,
}: EventComposerModalProps) {
  const [venues, setVenues] = useState<VenueRecord[]>([])
  const [title, setTitle] = useState(() => editingEvent?.title ?? '')
  const [description, setDescription] = useState(
    () => editingEvent?.description ?? '',
  )
  const [category, setCategory] = useState<EventCategory>(
    () => editingEvent?.category ?? 'Hackathon',
  )
  const [eventDate, setEventDate] = useState(
    () => editingEvent?.event_date ?? computeDefaultDate(),
  )
  const [startTime, setStartTime] = useState(
    () => editingEvent?.start_time.slice(0, 5) ?? '09:00',
  )
  const [endTime, setEndTime] = useState(
    () => editingEvent?.end_time.slice(0, 5) ?? '17:00',
  )
  const [deadlineLocal, setDeadlineLocal] = useState(
    () =>
      editingEvent?.registration_deadline.slice(0, 16) ??
      `${computeDefaultDate()}T08:00`,
  )
  const [venueMode, setVenueMode] = useState<'registered' | 'custom'>(() =>
    editingEvent && !editingEvent.venue_id ? 'custom' : 'registered',
  )
  const [venueId, setVenueId] = useState(() => editingEvent?.venue_id ?? '')
  const [venueSearch, setVenueSearch] = useState('')
  const [customVenueName, setCustomVenueName] = useState(
    () => editingEvent?.custom_venue_name ?? '',
  )
  const [customVenueDetails, setCustomVenueDetails] = useState(
    () => editingEvent?.custom_venue_details ?? '',
  )
  const [registrationMethod, setRegistrationMethod] =
    useState<RegistrationMethod>(
      () => editingEvent?.registration_method ?? 'internal',
    )
  const [externalUrl, setExternalUrl] = useState(
    () => editingEvent?.external_registration_url ?? '',
  )
  const [teamupEnabled, setTeamupEnabled] = useState<boolean>(
    () =>
      editingEvent?.teamup_enabled ??
      editingEvent?.registration_type === 'team',
  )
  const [maxParticipants, setMaxParticipants] = useState(
    () => editingEvent?.max_participants ?? 60,
  )
  const [minTeamSize, setMinTeamSize] = useState(
    () => editingEvent?.min_team_size ?? 2,
  )
  const [maxTeamSize, setMaxTeamSize] = useState(
    () => editingEvent?.max_team_size ?? 4,
  )
  const [instructions, setInstructions] = useState(
    () => editingEvent?.additional_instructions ?? '',
  )
  const [contactPersonName, setContactPersonName] = useState(
    () => editingEvent?.contact_person_name ?? creatorName ?? '',
  )
  const [contactPhone, setContactPhone] = useState(
    () => editingEvent?.contact_phone ?? '',
  )
  const [posterUrl, setPosterUrl] = useState<string>(
    () => editingEvent?.poster_url ?? '',
  )
  const [posterFile, setPosterFile] = useState<File | null>(null)
  const [previewOpen, setPreviewOpen] = useState(false)

  const [rawConflicts, setRawConflicts] = useState<VenueConflict[]>([])
  const [checkingVenue, setCheckingVenue] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    fetchVenues().then((res) => {
      if (!active) return
      setVenues(res.venues)
      if (!editingEvent && res.venues[0]) {
        setVenueId((prev) => prev || res.venues[0].id)
      }
    })
    return () => {
      active = false
    }
  }, [editingEvent])

  const canCheckVenue =
    open &&
    venueMode === 'registered' &&
    Boolean(venueId) &&
    Boolean(eventDate) &&
    Boolean(startTime) &&
    Boolean(endTime) &&
    endTime > startTime

  useEffect(() => {
    if (!canCheckVenue) return
    let active = true
    Promise.resolve().then(() => {
      if (active) setCheckingVenue(true)
    })

    checkVenueAvailability({
      venueId,
      eventDate,
      startTime,
      endTime,
      excludeEventId: editingEvent?.id,
    })
      .then((found) => {
        if (active) setRawConflicts(found)
      })
      .catch(() => {
        if (active) setRawConflicts([])
      })
      .finally(() => {
        if (active) setCheckingVenue(false)
      })

    return () => {
      active = false
    }
  }, [canCheckVenue, venueId, eventDate, startTime, endTime, editingEvent?.id])

  if (!open) return null

  const conflicts = canCheckVenue ? rawConflicts : []

  const filteredVenues = venues.filter((v) => {
    const q = venueSearch.trim().toLowerCase()
    if (!q) return true
    return (
      v.name.toLowerCase().includes(q) ||
      v.building.toLowerCase().includes(q) ||
      v.venue_type.toLowerCase().includes(q)
    )
  })

  const selectedVenueObj = venues.find((v) => v.id === venueId) ?? null
  const previewVenueLabel =
    venueMode === 'registered'
      ? selectedVenueObj?.name ?? 'Registered Venue'
      : customVenueName.trim() || 'Custom Venue'

  const handleSubmit = async (
    targetStatus: 'draft' | 'pending_approval',
  ) => {
    setError('')
    if (!title.trim() || !description.trim()) {
      setError('Event title and description are required.')
      return
    }
    if (!eventDate || !startTime || !endTime || !deadlineLocal) {
      setError('Date, start/end times, and registration deadline are required.')
      return
    }
    if (endTime <= startTime) {
      setError('End time must be after start time.')
      return
    }
    if (venueMode === 'registered' && !venueId) {
      setError('Please select a campus venue.')
      return
    }
    if (venueMode === 'registered' && conflicts.length > 0) {
      setError(
        `Selected venue has an overlapping booking (${conflicts[0].title}). Choose another time or venue.`,
      )
      return
    }
    if (venueMode === 'custom' && !customVenueName.trim()) {
      setError('Please enter a custom venue name.')
      return
    }
    if (registrationMethod === 'external' && !externalUrl.trim()) {
      setError('Please provide the external registration URL (e.g. Google Forms link).')
      return
    }
    if (teamupEnabled && minTeamSize > maxTeamSize) {
      setError('Minimum team size cannot exceed maximum team size.')
      return
    }
    if (!contactPersonName.trim()) {
      setError('Event contact person name is required.')
      return
    }
    const phoneValidation = validateIndianPhone(contactPhone)
    if (!phoneValidation.valid) {
      setError(phoneValidation.error)
      return
    }

    setSubmitting(true)
    try {
      let finalPosterUrl = posterUrl.trim() || null
      if (posterFile) {
        finalPosterUrl = await uploadEventPoster(posterFile, organisation.id)
      }

      const payload = {
        title: title.trim(),
        description: description.trim(),
        organisation_id: organisation.id,
        category,
        poster_url: finalPosterUrl,
        event_date: eventDate,
        start_time: startTime,
        end_time: endTime,
        registration_deadline: new Date(deadlineLocal).toISOString(),
        venue_id: venueMode === 'registered' ? venueId : null,
        custom_venue_name:
          venueMode === 'custom' ? customVenueName.trim() : null,
        custom_venue_details:
          venueMode === 'custom'
            ? customVenueDetails.trim() || null
            : null,
        registration_method: registrationMethod,
        external_registration_url:
          registrationMethod === 'external' ? externalUrl.trim() : null,
        registration_type: teamupEnabled
          ? ('team' as const)
          : ('individual' as const),
        teamup_enabled: teamupEnabled,
        max_participants: maxParticipants,
        min_team_size: teamupEnabled ? minTeamSize : 1,
        max_team_size: teamupEnabled ? maxTeamSize : 1,
        additional_instructions: instructions.trim() || null,
        contact_person_name: contactPersonName.trim(),
        contact_phone: phoneValidation.formatted,
        is_demo_contact: false,
        status: targetStatus,
      }

      if (editingEvent) {
        await updateEvent(editingEvent.id, payload)
      } else {
        await createEvent(payload, creatorId)
      }
      onSaved()
      if (!inline) onClose()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to save event.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  const formContent = (
    <div className="border-2 border-[#092C2B] bg-[#FAF9F4] text-[#092C2B]">
      <div className="flex items-center justify-between border-b border-[#092C2B]/20 bg-[#092C2B] px-6 py-4 text-[#F3F1E8]">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#C6FF3D]">
            {organisation.name}
            {organisation.department ? ` (${organisation.department})` : ''}
          </p>
          <h2 className="font-display text-xl font-extrabold text-[#F3F1E8]">
            {editingEvent ? 'Edit Event Submission' : 'Create Campus Event'}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline-light"
            size="sm"
            onClick={() => setPreviewOpen((prev) => !prev)}
          >
            <Eye className="h-3.5 w-3.5" />
            {previewOpen ? 'Back to Form' : 'Preview'}
          </Button>
          {!inline && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="cursor-pointer border border-[#F3F1E8]/25 p-1.5 text-[#F3F1E8] hover:bg-[#C6FF3D] hover:text-[#092C2B]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {previewOpen ? (
        <div className="space-y-4 p-6">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#092C2B]/65">
            Faculty &amp; Public Preview
          </p>
          <div className="overflow-hidden border border-[#092C2B]/20 bg-white">
            <div className="aspect-[16/7] w-full border-b border-[#092C2B]/15">
              <EventImage
                src={posterUrl || null}
                alt={title || 'Event poster preview'}
                category={category}
              />
            </div>
            <div className="p-5">
              <span className="bg-[#092C2B] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#C6FF3D]">
                {category}
              </span>
              <h3 className="mt-2 font-display text-2xl font-extrabold">
                {title || 'Untitled Event'}
              </h3>
              <p className="mt-1 font-mono text-xs text-[#092C2B]/65">
                {organisation.name} • {eventDate} ({startTime}–{endTime}) •{' '}
                {previewVenueLabel}
              </p>
              <p className="mt-3 text-sm text-[#092C2B]/80">
                {description || 'No description entered yet.'}
              </p>
              <p className="mt-3 font-mono text-xs text-[#092C2B]/70">
                Registration:{' '}
                {registrationMethod === 'external'
                  ? `External URL (${externalUrl || 'not set'})`
                  : `Platform (${maxParticipants} max)`}{' '}
                • TeamUp: {teamupEnabled ? `Enabled (${minTeamSize}–${maxTeamSize})` : 'Disabled'}
              </p>
              <p className="mt-2 font-mono text-xs text-[#092C2B]/80">
                Event Contact:{' '}
                {contactPersonName.trim() || 'Not specified'} •{' '}
                {contactPhone.trim() || 'Phone required'}
              </p>
            </div>
          </div>
          <div className="flex justify-end gap-2.5">
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={() => setPreviewOpen(false)}
            >
              Return to Editing
            </Button>
            <Button
              type="button"
              variant="lime"
              size="md"
              disabled={submitting}
              onClick={() => handleSubmit('pending_approval')}
            >
              Submit for Faculty Approval
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-5 p-6">
          {error && <ErrorBanner message={error} />}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#092C2B]">
                Event Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., HackHorizon 24-Hour Campus Buildathon"
                className="mt-1.5 h-10 w-full border border-[#092C2B]/25 bg-white px-3 text-sm text-[#092C2B]"
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#092C2B]">
                Host Organization
              </label>
              <input
                type="text"
                readOnly
                value={`${organisation.name}${organisation.department ? ` (${organisation.department})` : ''}`}
                className="mt-1.5 h-10 w-full border border-[#092C2B]/15 bg-[#F3F1E8] px-3 text-sm font-semibold text-[#092C2B]"
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#092C2B]">
                Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as EventCategory)}
                className="mt-1.5 h-10 w-full border border-[#092C2B]/25 bg-white px-3 text-sm text-[#092C2B]"
              >
                {ALL_EVENT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#092C2B]">
              Description *
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Outline the agenda, rules, eligibility, and highlights..."
              className="mt-1.5 w-full border border-[#092C2B]/25 bg-white p-3 text-sm text-[#092C2B]"
            />
          </div>

          {/* Poster Upload or URL */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#092C2B]">
                Poster Image URL
              </label>
              <input
                type="url"
                value={posterUrl}
                onChange={(e) => setPosterUrl(e.target.value)}
                placeholder="https://..."
                className="mt-1.5 h-10 w-full border border-[#092C2B]/25 bg-white px-3 text-sm text-[#092C2B]"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#092C2B]">
                Or Upload Poster File
              </label>
              <label className="mt-1.5 flex h-10 cursor-pointer items-center gap-2 border border-dashed border-[#092C2B]/30 bg-white px-3 text-xs text-[#092C2B] hover:border-[#092C2B]">
                <Upload className="h-4 w-4 shrink-0" />
                <span className="truncate">
                  {posterFile ? posterFile.name : 'Choose image file'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) =>
                    setPosterFile(e.target.files?.[0] ?? null)
                  }
                />
              </label>
            </div>
          </div>

          {/* Date, Time & Deadline */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#092C2B]">
                Event Date *
              </label>
              <input
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="mt-1.5 h-10 w-full border border-[#092C2B]/25 bg-white px-3 text-sm text-[#092C2B]"
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#092C2B]">
                Start Time *
              </label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="mt-1.5 h-10 w-full border border-[#092C2B]/25 bg-white px-3 text-sm text-[#092C2B]"
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#092C2B]">
                End Time *
              </label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="mt-1.5 h-10 w-full border border-[#092C2B]/25 bg-white px-3 text-sm text-[#092C2B]"
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#092C2B]">
                Reg. Deadline *
              </label>
              <input
                type="datetime-local"
                value={deadlineLocal}
                onChange={(e) => setDeadlineLocal(e.target.value)}
                className="mt-1.5 h-10 w-full border border-[#092C2B]/25 bg-white px-3 text-xs text-[#092C2B]"
              />
            </div>
          </div>

          {/* Venue Selection with Availability Check */}
          <div className="border border-[#092C2B]/20 bg-[#F3F1E8] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#092C2B]">
                Venue Selection *
              </span>
              <div className="flex border border-[#092C2B]/20 bg-white">
                <button
                  type="button"
                  onClick={() => setVenueMode('registered')}
                  className={`cursor-pointer px-3 py-1 font-mono text-[11px] font-semibold uppercase ${
                    venueMode === 'registered'
                      ? 'bg-[#092C2B] text-[#C6FF3D]'
                      : 'text-[#092C2B]/70'
                  }`}
                >
                  Registered Venue
                </button>
                <button
                  type="button"
                  onClick={() => setVenueMode('custom')}
                  className={`cursor-pointer px-3 py-1 font-mono text-[11px] font-semibold uppercase ${
                    venueMode === 'custom'
                      ? 'bg-[#092C2B] text-[#C6FF3D]'
                      : 'text-[#092C2B]/70'
                  }`}
                >
                  Custom Venue
                </button>
              </div>
            </div>

            {venueMode === 'registered' ? (
              <div className="mt-3 space-y-2.5">
                <input
                  type="text"
                  value={venueSearch}
                  onChange={(e) => setVenueSearch(e.target.value)}
                  placeholder="Filter venues by name or building..."
                  className="h-9 w-full border border-[#092C2B]/20 bg-white px-3 text-xs text-[#092C2B]"
                />
                <select
                  value={venueId}
                  onChange={(e) => setVenueId(e.target.value)}
                  className="h-10 w-full border border-[#092C2B]/25 bg-white px-3 text-sm font-medium text-[#092C2B]"
                >
                  {filteredVenues.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name} — {v.building} ({v.venue_type})
                    </option>
                  ))}
                </select>

                {checkingVenue ? (
                  <p className="font-mono text-xs text-[#092C2B]/70">
                    Checking venue availability...
                  </p>
                ) : conflicts.length > 0 ? (
                  <div className="flex items-start gap-2 border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-900">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
                    <span>
                      Booking conflict: <strong>{conflicts[0].title}</strong> is
                      already scheduled here on {eventDate} (
                      {conflicts[0].start_time.slice(0, 5)}–
                      {conflicts[0].end_time.slice(0, 5)}).
                    </span>
                  </div>
                ) : (
                  <p className="inline-flex items-center gap-1.5 font-mono text-xs text-[#092C2B]">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#092C2B]" />
                    Venue available for {eventDate} ({startTime}–{endTime})
                  </p>
                )}
              </div>
            ) : (
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  value={customVenueName}
                  onChange={(e) => setCustomVenueName(e.target.value)}
                  placeholder="Custom venue name *"
                  className="h-10 border border-[#092C2B]/25 bg-white px-3 text-sm text-[#092C2B]"
                />
                <input
                  type="text"
                  value={customVenueDetails}
                  onChange={(e) => setCustomVenueDetails(e.target.value)}
                  placeholder="Optional location details"
                  className="h-10 border border-[#092C2B]/25 bg-white px-3 text-sm text-[#092C2B]"
                />
              </div>
            )}
          </div>

          {/* Registration Method & TeamUp Configuration */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#092C2B]">
                Registration Method
              </label>
              <select
                value={registrationMethod}
                onChange={(e) =>
                  setRegistrationMethod(e.target.value as RegistrationMethod)
                }
                className="mt-1.5 h-10 w-full border border-[#092C2B]/25 bg-white px-3 text-sm text-[#092C2B]"
              >
                <option value="internal">EVENTRA Platform Registration</option>
                <option value="external">External URL (e.g. Google Form)</option>
              </select>
            </div>

            {registrationMethod === 'external' ? (
              <div>
                <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#092C2B]">
                  External Registration URL *
                </label>
                <input
                  type="url"
                  value={externalUrl}
                  onChange={(e) => setExternalUrl(e.target.value)}
                  placeholder="https://forms.gle/..."
                  className="mt-1.5 h-10 w-full border border-[#092C2B]/25 bg-white px-3 text-sm text-[#092C2B]"
                />
              </div>
            ) : (
              <div>
                <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#092C2B]">
                  Maximum Participants
                </label>
                <input
                  type="number"
                  min={1}
                  value={maxParticipants}
                  onChange={(e) => setMaxParticipants(Number(e.target.value))}
                  className="mt-1.5 h-10 w-full border border-[#092C2B]/25 bg-white px-3 text-sm text-[#092C2B]"
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 items-end gap-4 border border-[#092C2B]/15 bg-white p-4 sm:grid-cols-3">
            <label className="flex cursor-pointer items-center gap-2.5 text-sm font-bold text-[#092C2B]">
              <input
                type="checkbox"
                checked={teamupEnabled}
                onChange={(e) => setTeamupEnabled(e.target.checked)}
                className="h-4 w-4 accent-[#092C2B]"
              />
              Enable TeamUp (Team Event)
            </label>

            {teamupEnabled && (
              <>
                <div>
                  <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#092C2B]">
                    Min Team Size
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={12}
                    value={minTeamSize}
                    onChange={(e) => setMinTeamSize(Number(e.target.value))}
                    className="mt-1 h-9 w-full border border-[#092C2B]/25 bg-[#FAF9F4] px-3 text-sm text-[#092C2B]"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#092C2B]">
                    Max Team Size
                  </label>
                  <input
                    type="number"
                    min={minTeamSize}
                    max={15}
                    value={maxTeamSize}
                    onChange={(e) => setMaxTeamSize(Number(e.target.value))}
                    className="mt-1 h-9 w-full border border-[#092C2B]/25 bg-[#FAF9F4] px-3 text-sm text-[#092C2B]"
                  />
                </div>
              </>
            )}
          </div>

          {/* Required Event Contact Section */}
          <div className="border border-[#092C2B]/20 bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-[#092C2B]" />
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#092C2B]">
                  Event Contact *
                </span>
              </div>
              <span className="font-mono text-[10px] text-[#092C2B]/65">
                Published publicly only after Faculty approval
              </span>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="event-contact-name"
                  className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#092C2B]"
                >
                  Contact Person Name *
                </label>
                <input
                  id="event-contact-name"
                  type="text"
                  required
                  value={contactPersonName}
                  onChange={(e) => setContactPersonName(e.target.value)}
                  placeholder="Coordinator or responsible student name"
                  className="mt-1.5 h-10 w-full border border-[#092C2B]/25 bg-[#FAF9F4] px-3 text-sm text-[#092C2B] focus:border-[#092C2B] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="event-contact-phone"
                  className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#092C2B]"
                >
                  Contact Phone Number *
                </label>
                <input
                  id="event-contact-phone"
                  type="tel"
                  required
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="mt-1.5 h-10 w-full border border-[#092C2B]/25 bg-[#FAF9F4] px-3 text-sm text-[#092C2B] focus:border-[#092C2B] focus:bg-white focus:outline-none"
                />
                <p className="mt-1 font-mono text-[10px] text-[#092C2B]/60">
                  Valid 10-digit Indian mobile number (e.g., +91 98765 43210)
                </p>
              </div>
            </div>
          </div>

          <div>
            <label className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#092C2B]">
              Additional Instructions
            </label>
            <textarea
              rows={2}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="Prerequisites, laptops/equipment required, reporting time..."
              className="mt-1.5 w-full border border-[#092C2B]/25 bg-white p-3 text-sm text-[#092C2B]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#092C2B]/15 pt-4">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#092C2B]/65">
              Events require Faculty approval before publishing.
            </span>

            <div className="flex flex-wrap gap-2.5">
              {!inline && (
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  onClick={onClose}
                  disabled={submitting}
                >
                  Cancel
                </Button>
              )}
              <Button
                type="button"
                variant="outline-dark"
                size="md"
                disabled={submitting}
                onClick={() => handleSubmit('draft')}
              >
                Save as Draft
              </Button>
              <Button
                type="button"
                variant="lime"
                size="md"
                disabled={submitting}
                onClick={() => handleSubmit('pending_approval')}
              >
                {submitting ? 'Submitting...' : 'Submit for Faculty Approval'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )

  if (inline) {
    return formContent
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#092C2B]/75 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92vh] w-full max-w-3xl overflow-y-auto shadow-2xl"
      >
        {formContent}
      </div>
    </div>
  )
}
