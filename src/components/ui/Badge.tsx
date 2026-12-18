import type { RegistrationStatus } from '../../types/event'

interface StatusBadgeProps {
  status: RegistrationStatus
}

const STATUS_STYLES: Record<RegistrationStatus, string> = {
  'Registration Open':
    'bg-[#C6FF3D] text-[#092C2B] border-[#092C2B]/20',
  'Limited Seats':
    'bg-[#F3F1E8] text-[#092C2B] border-[#092C2B]/25',
  'Closing Soon':
    'bg-[#092C2B] text-[#C6FF3D] border-[#C6FF3D]/50',
  'Waitlist Open':
    'bg-[#F3F1E8]/90 text-[#092C2B]/75 border-[#092C2B]/20',
}

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.09em] ${STATUS_STYLES[status]}`}
    >
      {status}
    </span>
  )
}

interface CategoryBadgeProps {
  category: string
}

export function CategoryBadge({ category }: CategoryBadgeProps) {
  return (
    <span className="inline-flex items-center border border-[#F3F1E8]/20 bg-[#092C2B]/90 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#F3F1E8]">
      {category}
    </span>
  )
}
