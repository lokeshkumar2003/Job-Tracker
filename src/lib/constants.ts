export const STATUS_CONFIG = {
  applied:   { label: 'Applied',   color: 'bg-green-50 text-green-700 border border-green-200', dot: 'bg-green-500', hex: '#16A34A' },
  screening: { label: 'Screening', color: 'bg-amber-50 text-amber-700 border border-amber-200', dot: 'bg-amber-500', hex: '#D97706' },
  interview: { label: 'Interview', color: 'bg-violet-50 text-violet-700 border border-violet-200', dot: 'bg-violet-500', hex: '#7C3AED' },
  offer:     { label: 'Offer',     color: 'bg-blue-50 text-blue-700 border border-blue-200', dot: 'bg-blue-500', hex: '#2563EB' },
  accepted:  { label: 'Accepted',  color: 'bg-teal-50 text-teal-700 border border-teal-200', dot: 'bg-teal-500', hex: '#0D9488' },
  rejected:  { label: 'Rejected',  color: 'bg-red-50 text-red-700 border border-red-200', dot: 'bg-red-500', hex: '#DC2626' },
  ghosted:   { label: 'Ghosted',   color: 'bg-slate-100 text-slate-600 border border-slate-200', dot: 'bg-slate-400', hex: '#94A3B8' },
} as const;

export const STATUSES = Object.keys(STATUS_CONFIG) as (keyof typeof STATUS_CONFIG)[];

export const SOURCE_LABELS: Record<string, string> = {
  linkedin: 'LinkedIn',
  indeed: 'Indeed',
  company_site: 'Company Site',
  referral: 'Referral',
  other: 'Other',
};

export const SOURCES = Object.keys(SOURCE_LABELS);

// Deterministic palette for company-initial avatars — same company always gets the same color.
export const AVATAR_PALETTE = [
  { bg: 'bg-blue-50', text: 'text-blue-700' },
  { bg: 'bg-violet-50', text: 'text-violet-700' },
  { bg: 'bg-teal-50', text: 'text-teal-700' },
  { bg: 'bg-amber-50', text: 'text-amber-700' },
  { bg: 'bg-rose-50', text: 'text-rose-700' },
  { bg: 'bg-indigo-50', text: 'text-indigo-700' },
] as const;

export function avatarColorFor(name: string) {
  let hash = 0
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) >>> 0
  return AVATAR_PALETTE[hash % AVATAR_PALETTE.length]
}
