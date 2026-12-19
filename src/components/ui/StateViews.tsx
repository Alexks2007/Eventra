import { AlertCircle, Inbox } from 'lucide-react'
import type { ReactNode } from 'react'
import { sanitizeUserFacingMessage } from '../../lib/formatters'
import { Button } from './Button'

export function SkeletonCardGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="overflow-hidden border border-[#092C2B]/15 bg-[#FAF9F4] p-4"
        >
          <div className="aspect-[16/10] w-full animate-pulse bg-[#092C2B]/10" />
          <div className="mt-4 h-3 w-24 animate-pulse bg-[#092C2B]/15" />
          <div className="mt-2.5 h-5 w-3/4 animate-pulse bg-[#092C2B]/20" />
          <div className="mt-2 h-4 w-full animate-pulse bg-[#092C2B]/10" />
          <div className="mt-4 flex justify-between border-t border-[#092C2B]/10 pt-3">
            <div className="h-3 w-28 animate-pulse bg-[#092C2B]/10" />
            <div className="h-3 w-16 animate-pulse bg-[#092C2B]/15" />
          </div>
        </div>
      ))}
    </div>
  )
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode
  title: string
  description: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center border border-dashed border-[#092C2B]/30 bg-[#FAF9F4] px-6 py-14 text-center text-[#092C2B]">
      <div className="flex h-11 w-11 items-center justify-center bg-[#092C2B] text-[#C6FF3D]">
        {icon ?? <Inbox className="h-5 w-5" />}
      </div>
      <h3 className="mt-4 font-display text-lg font-bold text-[#092C2B]">
        {title}
      </h3>
      <p className="mt-1.5 max-w-md text-sm text-[#092C2B]/75">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export function ErrorBanner({
  message,
  onRetry,
}: {
  message: string
  onRetry?: () => void
}) {
  const safeMessage = sanitizeUserFacingMessage(message)
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-3 border border-red-700/35 bg-red-50 px-4 py-3 text-sm text-red-900"
    >
      <div className="flex items-center gap-2.5">
        <AlertCircle className="h-4 w-4 shrink-0 text-red-700" />
        <span>{safeMessage}</span>
      </div>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Try Again
        </Button>
      )}
    </div>
  )
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  confirmVariant = 'danger',
  loading = false,
  onConfirm,
  onCancel,
}: {
  open: boolean
  title: string
  description: string
  confirmLabel?: string
  confirmVariant?: 'primary' | 'danger' | 'lime'
  loading?: boolean
  onConfirm: () => void
  onCancel: () => void
}) {
  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#092C2B]/70 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      onClick={onCancel}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md border-2 border-[#092C2B] bg-[#F3F1E8] p-6 text-[#092C2B] shadow-xl"
      >
        <h3 className="font-display text-lg font-bold text-[#092C2B]">
          {title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-[#092C2B]/80">
          {description}
        </p>
        <div className="mt-6 flex justify-end gap-2.5">
          <Button
            variant="secondary"
            size="sm"
            onClick={onCancel}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            variant={confirmVariant}
            size="sm"
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? 'Processing...' : confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  )
}
