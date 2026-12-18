import { Link } from 'react-router-dom'

interface BrandMarkProps {
  tone?: 'dark' | 'light'
  size?: 'sm' | 'md' | 'lg'
  to?: string
}

export function BrandMark({
  tone = 'dark',
  size = 'md',
  to = '/',
}: BrandMarkProps) {
  const isDark = tone === 'dark'
  const textSize =
    size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-base' : 'text-lg'
  const boxSize =
    size === 'lg' ? 'h-9 w-9' : size === 'sm' ? 'h-7 w-7' : 'h-8 w-8'

  return (
    <Link
      to={to}
      className="group inline-flex items-center gap-2.5 focus:outline-none"
      aria-label="EVENTRA home"
    >
      <span
        className={`${boxSize} flex items-center justify-center border transition-transform duration-200 group-hover:-translate-y-0.5 ${
          isDark
            ? 'border-[#F3F1E8]/25 bg-[#061F1E]'
            : 'border-[#092C2B]/25 bg-[#092C2B]'
        }`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-4 w-4"
          aria-hidden="true"
        >
          <path
            d="M5 6.5H19M5 12H14M5 17.5H19"
            stroke="#F3F1E8"
            strokeWidth="2.2"
            strokeLinecap="square"
          />
          <rect x="16.5" y="10.5" width="3" height="3" fill="#C6FF3D" />
        </svg>
      </span>
      <span className="flex items-baseline gap-2">
        <span
          className={`font-display ${textSize} font-extrabold tracking-[0.06em] ${
            isDark ? 'text-[#F3F1E8]' : 'text-[#092C2B]'
          }`}
        >
          EVENTRA
        </span>
        <span
          className={`hidden font-mono text-[10px] font-medium uppercase tracking-[0.18em] sm:inline ${
            isDark ? 'text-[#C6FF3D]' : 'text-[#092C2B]/70'
          }`}
        >
          RSET
        </span>
      </span>
    </Link>
  )
}
