import Link from 'next/link'
import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { Briefcase, FileText, Download, Plus } from 'lucide-react'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { Button } from '@/components/ui/button'
import { AnimatedList } from '@/components/animated'
import { Stats } from './stats'
import { Filters } from './filters'
import { ApplicationList } from './application-list'
import { Pipeline } from './pipeline'
import { signOut } from '@/app/actions'
import type { AppStatus, AppSource } from '@/generated/prisma/client'

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; source?: string; view?: string }>
}) {
  const params = await searchParams
  const session = await auth()
  if (!session?.user?.id) redirect('/login')
  const userId = session.user.id

  const where: any = { userId }
  if (params.status) where.status = params.status as AppStatus
  if (params.source) where.source = params.source as AppSource
  if (params.q) {
    where.OR = [
      { company: { contains: params.q, mode: 'insensitive' } },
      { title: { contains: params.q, mode: 'insensitive' } },
    ]
  }

  const applications = await prisma.application.findMany({
    where,
    orderBy: { appliedAt: 'desc' },
  })

  const allApps = (params.status || params.source || params.q)
    ? await prisma.application.findMany({ where: { userId }, select: { status: true } })
    : applications

  const isPipeline = params.view === 'pipeline'

  return (
    <div className="flex flex-col min-h-screen">
      <AnimatedList delay={0}>
        <header className="border-b border-border/50 bg-card/50 backdrop-blur-sm sticky top-0 z-10">
          <div className="container mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 border border-primary/20">
                <Briefcase className="size-4 text-primary" />
              </div>
              <h1 className="text-lg font-semibold tracking-tight">Job Tracker</h1>
            </div>
            <div className="flex items-center gap-2">
              <Link href="/resume">
                <Button variant="outline" size="sm" className="gap-1.5 border-border text-muted-foreground hover:text-foreground">
                  <FileText className="size-3.5" />
                  <span className="hidden sm:inline">Resume</span>
                </Button>
              </Link>
              <a href="/api/export">
                <Button variant="outline" size="sm" className="gap-1.5 border-border text-muted-foreground hover:text-foreground">
                  <Download className="size-3.5" />
                  <span className="hidden sm:inline">Export</span>
                </Button>
              </a>
              <Link href="/applications/new">
                <Button size="sm" className="gap-1.5">
                  <Plus className="size-3.5" strokeWidth={2.5} />
                  <span className="hidden sm:inline">Add Application</span>
                </Button>
              </Link>
              <form action={signOut}>
                <Button variant="ghost" size="sm" type="submit" className="text-muted-foreground hover:text-foreground">
                  Sign out
                </Button>
              </form>
            </div>
          </div>
        </header>
      </AnimatedList>

      <main className="container mx-auto px-4 sm:px-6 py-6 space-y-6 flex-1">
        <Stats applications={allApps as any} />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <Suspense>
            <Filters />
          </Suspense>
          <div className="flex gap-1 bg-secondary rounded-lg p-1">
            <Link href={`/dashboard?${new URLSearchParams({ ...params, view: 'list' }).toString()}`}>
              <Button variant={!isPipeline ? 'default' : 'ghost'} size="sm" className={`h-7 px-3 text-xs ${isPipeline ? 'text-muted-foreground' : ''}`}>
                List
              </Button>
            </Link>
            <Link href={`/dashboard?${new URLSearchParams({ ...params, view: 'pipeline' }).toString()}`}>
              <Button variant={isPipeline ? 'default' : 'ghost'} size="sm" className={`h-7 px-3 text-xs ${!isPipeline ? 'text-muted-foreground' : ''}`}>
                Pipeline
              </Button>
            </Link>
          </div>
        </div>

        {isPipeline ? <Pipeline applications={applications} /> : <ApplicationList applications={applications} />}
      </main>
    </div>
  )
}
