export const STATUS_CONFIG = {
  applied:   { label: 'Applied',   color: 'bg-blue-500/15 text-blue-400 border border-blue-500/20' },
  screening: { label: 'Screening', color: 'bg-amber-500/15 text-amber-400 border border-amber-500/20' },
  interview: { label: 'Interview', color: 'bg-violet-500/15 text-violet-400 border border-violet-500/20' },
  offer:     { label: 'Offer',     color: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20' },
  accepted:  { label: 'Accepted',  color: 'bg-green-500/15 text-green-400 border border-green-500/20' },
  rejected:  { label: 'Rejected',  color: 'bg-red-500/15 text-red-400 border border-red-500/20' },
  ghosted:   { label: 'Ghosted',   color: 'bg-zinc-500/15 text-zinc-400 border border-zinc-500/20' },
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
