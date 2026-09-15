import Link from 'next/link'
import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { Plus, Download } from 'lucide-react'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { AppShell } from '@/components/shell/app-shell'
import { Button } from '@/components/ui/button'
import { Filters } from '@/app/dashboard/filters'
import { ApplicationList } from '@/app/dashboard/application-list'
import { Pipeline } from '@/app/dashboard/pipeline'
import { displayName } from '@/lib/user-display'
import type { AppStatus, AppSource } from '@/generated/prisma/client'

export default async function ApplicationsPage({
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

  const applications = await prisma.application.findMany({ where, orderBy: { appliedAt: 'desc' } })
  const isPipeline = params.view === 'pipeline'
  const name = displayName(session.user.name, session.user.email!)

  return (
    <AppShell userName={name} userEmail={session.user.email!}>
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-heading font-semibold tracking-tight text-foreground">Applications</h1>
            <p className="text-sm text-muted-foreground mt-1">{applications.length} tracked</p>
          </div>
          <div className="flex items-center gap-2">
            <a href="/api/export">
              <Button variant="outline" size="sm" className="gap-1.5">
                <Download className="size-3.5" />
                <span className="hidden sm:inline">Export</span>
              </Button>
            </a>
            <Link href="/applications/new">
              <Button size="sm" className="gap-1.5">
                <Plus className="size-3.5" strokeWidth={2.5} />
                Add Application
              </Button>
            </Link>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <Suspense>
            <Filters basePath="/applications" />
          </Suspense>
          <div className="flex gap-1 bg-secondary rounded-lg p-1 w-fit">
            <Link href={`/applications?${new URLSearchParams({ ...params, view: 'list' }).toString()}`}>
              <Button variant={!isPipeline ? 'default' : 'ghost'} size="sm" className={`h-7 px-3 text-xs ${isPipeline ? 'text-muted-foreground' : ''}`}>
                List
              </Button>
            </Link>
            <Link href={`/applications?${new URLSearchParams({ ...params, view: 'pipeline' }).toString()}`}>
              <Button variant={isPipeline ? 'default' : 'ghost'} size="sm" className={`h-7 px-3 text-xs ${!isPipeline ? 'text-muted-foreground' : ''}`}>
                Pipeline
              </Button>
            </Link>
          </div>
        </div>

        {isPipeline ? <Pipeline applications={applications} /> : <ApplicationList applications={applications} />}
      </div>
    </AppShell>
  )
}
