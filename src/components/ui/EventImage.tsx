import { useState } from 'react'

interface EventImageProps {
  src: string | null
  alt: string
  category?: string
  className?: string
  priority?: boolean
}

export function EventImage({
  src,
  alt,
  category = 'Event',
  className = '',
  priority = false,
}: EventImageProps) {
  const [hasError, setHasError] = useState(false)
  const [isLoaded, setIsLoaded] = useState(false)

  if (!src || hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#092C2B] p-5 text-[#F3F1E8] ${className}`}
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(243, 241, 232, 0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(243, 241, 232, 0.14) 1px, transparent 1px)',
            backgroundSize: '32px 32px',
          }}
        />
        <span className="relative z-10 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C6FF3D]">
          EVENTRA // {category}
        </span>
        <div className="relative z-10 flex items-end justify-between border-t border-[#F3F1E8]/20 pt-3">
          <span className="font-display text-sm font-bold text-[#F3F1E8]">
            Campus Visual
          </span>
          <span className="h-2.5 w-2.5 bg-[#C6FF3D]" />
        </div>
      </div>
    )
  }

  return (
    <div className={`relative h-full w-full overflow-hidden bg-[#061F1E] ${className}`}>
      {!isLoaded && (
        <div className="absolute inset-0 animate-pulse bg-[#0E3A38]" />
      )}
      <img
        src={src}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        onLoad={() => setIsLoaded(true)}
        onError={() => setHasError(true)}
        className={`h-full w-full object-cover transition-all duration-500 ${
          isLoaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  )
}
