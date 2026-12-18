import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router-dom'

type ButtonVariant =
  | 'lime'
  | 'teal'
  | 'primary'
  | 'pearl'
  | 'secondary'
  | 'outline'
  | 'outline-light'
  | 'outline-dark'
  | 'danger'
  | 'ghost'
type ButtonSize = 'sm' | 'md' | 'lg'

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  lime:
    'bg-[#C6FF3D] text-[#092C2B] border border-[#C6FF3D] hover:bg-[#D5FF6B] active:bg-[#B4F024]',
  teal:
    'bg-[#092C2B] text-[#F3F1E8] border border-[#092C2B] hover:bg-[#0E3A38]',
  primary:
    'bg-[#092C2B] text-[#C6FF3D] border border-[#092C2B] hover:bg-[#0E3A38]',
  pearl:
    'bg-[#F3F1E8] text-[#092C2B] border border-[#F3F1E8] hover:bg-[#E5E1D3]',
  secondary:
    'bg-[#FAF9F4] text-[#092C2B] border border-[#092C2B]/20 hover:bg-[#E5E1D3]/60',
  outline:
    'bg-transparent text-[#092C2B] border border-[#092C2B]/30 hover:bg-[#092C2B] hover:text-[#F3F1E8]',
  'outline-light':
    'bg-transparent text-[#F3F1E8] border border-[#F3F1E8]/35 hover:border-[#C6FF3D] hover:text-[#C6FF3D]',
  'outline-dark':
    'bg-transparent text-[#092C2B] border border-[#092C2B]/30 hover:bg-[#092C2B] hover:text-[#F3F1E8]',
  danger:
    'bg-red-700 text-[#F3F1E8] border border-red-800 hover:bg-red-800',
  ghost:
    'bg-transparent text-[#092C2B]/75 border border-transparent hover:text-[#092C2B] hover:bg-[#092C2B]/[0.06]',
}

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-9 px-3.5 text-xs',
  md: 'h-10 px-5 text-sm',
  lg: 'h-12 px-6 text-sm',
}

const BASE_CLASSES =
  'inline-flex items-center justify-center gap-2 font-semibold tracking-[-0.01em] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF3D] disabled:pointer-events-none disabled:opacity-50 cursor-pointer'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  children: ReactNode
}

export function Button({
  variant = 'lime',
  size = 'md',
  className = '',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={`${BASE_CLASSES} ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

interface AnchorButtonProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  children: ReactNode
}

export function AnchorButton({
  variant = 'lime',
  size = 'md',
  className = '',
  children,
  ...props
}: AnchorButtonProps) {
  return (
    <a
      className={`${BASE_CLASSES} ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {children}
    </a>
  )
}

interface LinkButtonProps {
  to: string
  variant?: ButtonVariant
  size?: ButtonSize
  className?: string
  children: ReactNode
}

export function LinkButton({
  to,
  variant = 'lime',
  size = 'md',
  className = '',
  children,
}: LinkButtonProps) {
  return (
    <Link
      to={to}
      className={`${BASE_CLASSES} ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
    >
      {children}
    </Link>
  )
}
