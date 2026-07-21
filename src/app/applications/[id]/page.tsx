import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { STATUS_CONFIG, SOURCE_LABELS } from '@/lib/constants'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { StatusBadge } from '@/components/status-badge'
import { AnimatedList } from '@/components/animated'
import { ApplicationActions } from './application-actions'
import type { AppStatus } from '@/generated/prisma/client'

export default async function ApplicationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const session = await auth()
  const userId = session!.user!.id!

  const app = await prisma.application.findFirst({ where: { id, userId } })
  if (!app) notFound()

  const history = await prisma.statusHistory.findMany({
    where: { applicationId: id },
    orderBy: { changedAt: 'asc' },
  })

  return (
    <div className="min-h-screen">
      <AnimatedList delay={0}>
        <header className="border-b border-border/50 bg-card/50 backdrop-blur-sm sticky top-0 z-10">
          <div className="container mx-auto px-4 sm:px-6 py-4 flex items-center gap-4">
            <Link href="/dashboard">
              <Button variant="ghost" size="sm" className="gap-1.5 text-muted-foreground hover:text-foreground">
                <ChevronLeft className="size-3.5" />
                Back
              </Button>
            </Link>
          </div>
        </header>
      </AnimatedList>

      <main className="container mx-auto px-4 sm:px-6 py-8 max-w-3xl">
        <AnimatedList delay={0.1}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">{app.company}</h1>
              <p className="text-lg text-muted-foreground mt-1">{app.title}</p>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge status={app.status} />
              <ApplicationActions id={id} company={app.company} app={JSON.parse(JSON.stringify(app))} />
            </div>
          </div>
        </AnimatedList>

        <AnimatedList delay={0.2}>
          <Card className="mb-8">
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <Detail label="Source" value={SOURCE_LABELS[app.source] || app.source} />
                <Detail label="Applied" value={app.appliedAt.toISOString().split('T')[0]} />
                {app.url && (
                  <Detail label="URL" value={
                    <a href={app.url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline break-all">
                      {app.url}
                    </a>
                  } />
                )}
                {(app.salaryMin || app.salaryMax) && (
                  <Detail label="Salary Range" value={
                    [app.salaryMin && `$${app.salaryMin.toLocaleString()}`, app.salaryMax && `$${app.salaryMax.toLocaleString()}`]
                      .filter(Boolean).join(' – ')
                  } />
                )}
                {app.resumeVersion && <Detail label="Resume Version" value={app.resumeVersion} />}
                {app.notes && (
                  <div className="sm:col-span-2">
                    <Detail label="Notes" value={app.notes} />
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </AnimatedList>

        <AnimatedList delay={0.3}>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Status Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-0 relative">
                <div className="absolute left-[5px] top-2 bottom-2 w-px bg-border" />
                {history.map((h) => (
                  <div key={h.id} className="flex items-start gap-4 py-2 relative">
                    <div className="w-[11px] h-[11px] rounded-full bg-primary border-2 border-background flex-shrink-0 mt-1 z-10" />
                    <div className="text-sm">
                      {h.fromStatus ? (
                        <>
                          <span className="text-muted-foreground">{STATUS_CONFIG[h.fromStatus as AppStatus]?.label}</span>
                          <span className="text-muted-foreground mx-1.5">&rarr;</span>
                          <span className="font-medium">{STATUS_CONFIG[h.toStatus as AppStatus]?.label}</span>
                        </>
                      ) : (
                        <span className="font-medium">{STATUS_CONFIG[h.toStatus as AppStatus]?.label}</span>
                      )}
                      <span className="text-muted-foreground ml-3 text-xs tabular-nums">
                        {h.changedAt.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </AnimatedList>
      </main>
    </div>
  )
}

function Detail({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">{label}</p>
      <p className="text-sm">{value}</p>
    </div>
  )
}
