import { useState } from 'react'
import { getCompanyInitials } from '@/lib/format'

const AVATAR_TONES = [
  'bg-teal-50 text-teal-800 border-teal-200/80',
  'bg-sky-50 text-sky-800 border-sky-200/80',
  'bg-indigo-50 text-indigo-800 border-indigo-200/80',
  'bg-amber-50 text-amber-900 border-amber-200/80',
  'bg-emerald-50 text-emerald-800 border-emerald-200/80',
  'bg-stone-100 text-stone-700 border-stone-200',
]

function pickTone(name: string): string {
  let hash = 0
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) | 0
  }
  return AVATAR_TONES[Math.abs(hash) % AVATAR_TONES.length]
}

interface CompanyLogoProps {
  companyName: string
  logoUrl?: string
  size?: 'sm' | 'md' | 'lg'
}

const SIZE_MAP = {
  sm: { box: 'h-9 w-9 rounded-lg text-xs', px: 36 },
  md: { box: 'h-11 w-11 rounded-xl text-sm', px: 44 },
  lg: { box: 'h-14 w-14 rounded-xl text-base', px: 56 },
}

export function CompanyLogo({
  companyName,
  logoUrl,
  size = 'md',
}: CompanyLogoProps) {
  const [imgFailed, setImgFailed] = useState(false)
  const { box, px } = SIZE_MAP[size]
  const showImage = Boolean(logoUrl) && !imgFailed

  if (showImage) {
    return (
      <div
        className={`relative shrink-0 overflow-hidden border border-hairline bg-white ${box}`}
      >
        <img
          src={logoUrl}
          alt={`${companyName} logo`}
          width={px}
          height={px}
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-contain p-1"
        />
      </div>
    )
  }

  return (
    <div
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center border font-semibold tracking-tight ${box} ${pickTone(companyName)}`}
    >
      {getCompanyInitials(companyName)}
    </div>
  )
}
