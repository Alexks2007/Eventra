import { ImageOff } from 'lucide-react'
import { useState } from 'react'

interface EventImageProps {
  src: string | null
  alt: string
  category?: string
  className?: string
  priority?: boolean
}

const CATEGORY_FALLBACK_IMAGES: Record<string, string> = {
  Hackathon: '/images/events/iedc-hacksus.jpg',
  Hackathons: '/images/events/iedc-hacksus.jpg',
  Workshop: '/images/events/iic-start-it-up.jpg',
  Workshops: '/images/events/iic-start-it-up.jpg',
  Technical: '/images/events/csi-codestorm.jpg',
  Competitions: '/images/events/csi-codestorm.jpg',
  Quiz: '/images/events/quiz-club-brainbrawl.jpg',
  Debate: '/images/events/debate-club-great-campus-debate.jpg',
  Music: '/images/events/malhaar-voice-hunt-27.jpg',
  Dance: '/images/events/pravahaa-step-up.jpg',
  Cultural: '/images/events/pravahaa-step-up.jpg',
  'Social Impact': '/images/events/nss-green-campus.jpg',
  Seminars: '/images/events/articon-overtime-ai-bootcamp.jpg',
}

const DEFAULT_FALLBACK_IMAGE = '/images/events/acm-algorush.jpg'

export function EventImage({
  src,
  alt,
  category = 'Event',
  className = '',
  priority = false,
}: EventImageProps) {
  const [failedUrls, setFailedUrls] = useState<string[]>([])
  const [loadedUrl, setLoadedUrl] = useState<string | null>(null)

  const trimmedSrc = src?.trim() || null
  const categoryFallback =
    CATEGORY_FALLBACK_IMAGES[category] ?? DEFAULT_FALLBACK_IMAGE

  const activeSrc =
    trimmedSrc && !failedUrls.includes(trimmedSrc)
      ? trimmedSrc
      : !failedUrls.includes(categoryFallback)
        ? categoryFallback
        : null

  if (!activeSrc) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[#092C2B] p-6 text-center text-[#F3F1E8] ${className}`}
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(243, 241, 232, 0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(243, 241, 232, 0.14) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />
        <div className="relative z-10 flex flex-col items-center gap-2 border border-[#F3F1E8]/20 bg-[#061F1E]/90 px-5 py-4">
          <ImageOff className="h-5 w-5 text-[#C6FF3D]" />
          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#C6FF3D]">
            EVENTRA • {category}
          </span>
          <span className="max-w-[220px] truncate font-display text-xs font-bold text-[#F3F1E8]">
            {alt}
          </span>
        </div>
      </div>
    )
  }

  const isLoaded = loadedUrl === activeSrc

  return (
    <div className={`relative h-full w-full overflow-hidden bg-[#061F1E] ${className}`}>
      {!isLoaded && (
        <div className="absolute inset-0 animate-pulse bg-[#0E3A38]" />
      )}
      <img
        key={activeSrc}
        src={activeSrc}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        onLoad={() => setLoadedUrl(activeSrc)}
        onError={() =>
          setFailedUrls((prev) =>
            prev.includes(activeSrc) ? prev : [...prev, activeSrc],
          )
        }
        className={`h-full w-full object-cover transition-all duration-500 ${
          isLoaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  )
}
