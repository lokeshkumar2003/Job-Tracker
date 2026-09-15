import Link from 'next/link'
import { redirect } from 'next/navigation'
import { FileText, Send, MessageSquare, XCircle, Plus, Calendar } from 'lucide-react'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { AppShell } from '@/components/shell/app-shell'
import { Button } from '@/components/ui/button'
import { StatCard } from './stat-card'
import { ApplicationsChart } from './applications-chart'
import { StatusChart } from './status-chart'
import { RangeSelect } from './range-select'
import { RecentApplications } from './recent-applications'
import { weeklySeries, statusBreakdown, monthOverMonthTrend } from '@/lib/dashboard-metrics'
import { displayName } from '@/lib/user-display'

const RANGE_WEEKS: Record<string, number> = { '8w': 8, '12w': 12, '26w': 26 }
const STATUS_MONTHS: Record<string, number> = { '3m': 3, '6m': 6, '12m': 12, all: Infinity }

function greeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 18) return 'Good afternoon'
  return 'Good evening'
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string; statusWindow?: string }>
}) {
  const params = await searchParams
  const session = await auth()
  if (!session?.user?.id) redirect('/login')
  const userId = session.user.id

  const applications = await prisma.application.findMany({
    where: { userId },
    orderBy: { appliedAt: 'desc' },
  })

  const name = displayName(session.user.name, session.user.email!)
  const isOffer = (s: string) => s === 'offer' || s === 'accepted'
  const isRejected = (s: string) => s === 'rejected' || s === 'ghosted'

  const totalTrend = monthOverMonthTrend(applications.map((a) => a.appliedAt))
  const interviewTrend = monthOverMonthTrend(applications.filter((a) => a.status === 'interview').map((a) => a.appliedAt))
  const offerTrend = monthOverMonthTrend(applications.filter((a) => isOffer(a.status)).map((a) => a.appliedAt))
  const rejectedTrend = monthOverMonthTrend(applications.filter((a) => isRejected(a.status)).map((a) => a.appliedAt))

  const rangeKey = RANGE_WEEKS[params.range ?? ''] ? params.range! : '8w'
  const weeks = weeklySeries(applications.map((a) => a.appliedAt), RANGE_WEEKS[rangeKey])

  const windowKey = STATUS_MONTHS[params.statusWindow ?? ''] ? params.statusWindow! : '6m'
  const windowMonths = STATUS_MONTHS[windowKey]
  const windowCutoff = new Date()
  windowCutoff.setMonth(windowCutoff.getMonth() - windowMonths)
  const statusApps = windowMonths === Infinity ? applications : applications.filter((a) => a.appliedAt >= windowCutoff)
  const slices = statusBreakdown(statusApps.map((a) => a.status))

  const today = new Date()

  return (
    <AppShell userName={name} userEmail={session.user.email!}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-heading font-semibold tracking-tight text-foreground">{greeting()}, {name.split(' ')[0]} 👋</h1>
            <p className="text-sm text-muted-foreground mt-1">
              {applications.length} application{applications.length === 1 ? '' : 's'}. Keep going — you&apos;re building your future.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide flex items-center gap-1 justify-end">
                <Calendar className="size-3" />
                {today.toLocaleDateString('en-US', { weekday: 'long' })}
              </p>
              <p className="text-sm font-medium text-foreground">{today.toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
            </div>
            <Link href="/applications/new">
              <Button className="gap-1.5">
                <Plus className="size-3.5" strokeWidth={2.5} />
                Add Application
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total Applied" value={applications.length} icon={FileText} iconBg="bg-green-50" iconColor="text-green-600" pctChange={totalTrend.pctChange} />
          <StatCard label="Interviews" value={applications.filter((a) => a.status === 'interview').length} icon={MessageSquare} iconBg="bg-violet-50" iconColor="text-violet-600" pctChange={interviewTrend.pctChange} />
          <StatCard label="Offers" value={applications.filter((a) => isOffer(a.status)).length} icon={Send} iconBg="bg-blue-50" iconColor="text-blue-600" pctChange={offerTrend.pctChange} />
          <StatCard label="Rejected" value={applications.filter((a) => isRejected(a.status)).length} icon={XCircle} iconBg="bg-red-50" iconColor="text-red-600" pctChange={rejectedTrend.pctChange} />
        </div>

        <div id="analytics" className="grid grid-cols-1 lg:grid-cols-2 gap-4 scroll-mt-20">
          <div className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center justify-between mb-1">
              <div>
                <h2 className="text-sm font-semibold text-foreground">Applications Over Time</h2>
                <p className="text-xs text-muted-foreground">Your job search journey</p>
              </div>
              <RangeSelect
                param="range"
                value={rangeKey}
                options={[
                  { value: '8w', label: 'Last 8 weeks' },
                  { value: '12w', label: 'Last 12 weeks' },
                  { value: '26w', label: 'Last 6 months' },
                ]}
              />
            </div>
            <ApplicationsChart data={weeks} />
          </div>

          <div className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-foreground">Applications Status</h2>
              <RangeSelect
                param="statusWindow"
                value={windowKey}
                options={[
                  { value: '3m', label: 'Last 3 months' },
                  { value: '6m', label: 'Last 6 months' },
                  { value: '12m', label: 'Last 12 months' },
                  { value: 'all', label: 'All time' },
                ]}
              />
            </div>
            <StatusChart slices={slices} total={statusApps.length} />
          </div>
        </div>

        <RecentApplications applications={applications.slice(0, 6)} />
      </div>
    </AppShell>
  )
}
