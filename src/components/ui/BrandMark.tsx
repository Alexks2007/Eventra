import { Link } from 'react-router-dom'

interface BrandMarkProps {
  tone?: 'dark' | 'light'
  size?: 'sm' | 'md' | 'lg'
  to?: string
}

const SIZE_CLASSES: Record<
  NonNullable<BrandMarkProps['size']>,
  { emblem: string; wordmark: string; gap: string }
> = {
  sm: {
    emblem: 'h-8 w-8',
    wordmark: 'text-lg tracking-[0.07em]',
    gap: 'gap-2.5',
  },
  md: {
    emblem: 'h-9 w-9 sm:h-10 sm:w-10',
    wordmark: 'text-[21px] sm:text-[24px] tracking-[0.08em]',
    gap: 'gap-2.5 sm:gap-3',
  },
  lg: {
    emblem: 'h-11 w-11 sm:h-12 sm:w-12',
    wordmark: 'text-[26px] sm:text-[32px] tracking-[0.08em]',
    gap: 'gap-3 sm:gap-3.5',
  },
}

/**
 * Architectural EVENTRA monogram + Syne ExtraBold wordmark.
 * Shared across navbar, footer, authentication, and judge demo surfaces.
 */
export function BrandMark({
  tone = 'dark',
  size = 'md',
  to = '/',
}: BrandMarkProps) {
  const isDark = tone === 'dark'
  const sizing = SIZE_CLASSES[size]

  return (
    <Link
      to={to}
      className={`group inline-flex shrink-0 items-center whitespace-nowrap ${sizing.gap} focus:outline-none`}
      aria-label="EVENTRA home"
    >
      <svg
        viewBox="0 0 40 40"
        fill="none"
        className={`${sizing.emblem} shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5`}
        aria-hidden="true"
      >
        {/* Chamfered architectural badge */}
        <path
          d="M6 1H39V34L34 39H1V6Z"
          fill={isDark ? '#061F1E' : '#092C2B'}
          stroke={isDark ? '#C6FF3D' : '#092C2B'}
          strokeOpacity={isDark ? 0.7 : 1}
          strokeWidth="1.5"
        />
        {/* Outer Pearl structural E frame */}
        <path
          d="M9.5 9.5H30.5L28 14.5H15V25.5H28L30.5 30.5H9.5V9.5Z"
          fill="#F3F1E8"
        />
        {/* Vibrant Neon Lime center power bar */}
        <path d="M17 17.5H27V22.5H17V17.5Z" fill="#C6FF3D" />
      </svg>

      <span
        className={`font-display ${sizing.wordmark} font-extrabold uppercase leading-none transition-colors ${
          isDark
            ? 'text-[#F3F1E8] group-hover:text-[#C6FF3D]'
            : 'text-[#092C2B]'
        }`}
      >
        EVENTRA
      </span>
    </Link>
  )
}
