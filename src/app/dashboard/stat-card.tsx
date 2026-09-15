import { ArrowUp, ArrowDown, Minus, type LucideIcon } from 'lucide-react'

interface StatCardProps {
  label: string
  value: number
  icon: LucideIcon
  iconBg: string
  iconColor: string
  pctChange: number | null
}

export function StatCard({ label, value, icon: Icon, iconBg, iconColor, pctChange }: StatCardProps) {
  const flat = pctChange === null || pctChange === 0
  const up = pctChange !== null && pctChange > 0

  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        <div className={`flex size-8 items-center justify-center rounded-lg ${iconBg}`}>
          <Icon className={`size-4 ${iconColor}`} strokeWidth={2} />
        </div>
      </div>
      <p className="text-2xl font-semibold text-foreground tracking-tight tabular-nums">{value}</p>
      <div className="flex items-center gap-1 mt-1.5">
        {flat ? (
          <Minus className="size-3 text-muted-foreground" />
        ) : up ? (
          <ArrowUp className="size-3 text-green-600" />
        ) : (
          <ArrowDown className="size-3 text-red-600" />
        )}
        <span className={`text-xs font-medium ${flat ? 'text-muted-foreground' : up ? 'text-green-600' : 'text-red-600'}`}>
          {pctChange === null ? 'New' : `${Math.abs(Math.round(pctChange))}%`}
        </span>
        <span className="text-xs text-muted-foreground">vs last month</span>
      </div>
    </div>
  )
}
