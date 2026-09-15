import { avatarColorFor } from '@/lib/constants'

export function CompanyAvatar({ name, size = 'md' }: { name: string; size?: 'sm' | 'md' }) {
  const { bg, text } = avatarColorFor(name)
  const dim = size === 'sm' ? 'size-7 text-[11px]' : 'size-8 text-xs'
  return (
    <div className={`flex ${dim} shrink-0 items-center justify-center rounded-lg ${bg} ${text} font-semibold`}>
      {name.trim().charAt(0).toUpperCase() || '?'}
    </div>
  )
}
