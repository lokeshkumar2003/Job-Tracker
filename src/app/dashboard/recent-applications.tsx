import Link from 'next/link'
import { Briefcase } from 'lucide-react'
import { CompanyAvatar } from '@/components/company-avatar'
import { StatusBadge } from '@/components/status-badge'
import { RowActions } from './row-actions'
import { SOURCE_LABELS, STATUS_CONFIG } from '@/lib/constants'
import type { Application } from '@/generated/prisma/client'

export function RecentApplications({ applications }: { applications: Application[] }) {
  return (
    <div className="rounded-xl border border-border bg-card">
      <div className="flex items-center justify-between px-5 py-4 border-b border-border">
        <h2 className="text-sm font-semibold text-foreground">Recent Applications</h2>
        <Link href="/applications" className="text-xs font-medium text-primary hover:underline">
          View all →
        </Link>
      </div>

      {applications.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-14 text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-secondary mb-3">
            <Briefcase className="size-5 text-muted-foreground" />
          </div>
          <p className="text-sm font-medium text-foreground">No applications yet</p>
          <p className="text-xs text-muted-foreground mt-0.5 mb-3">Start tracking your job search</p>
          <Link href="/applications/new" className="text-xs font-medium text-primary hover:underline">
            Add your first application
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left text-[11px] font-medium text-muted-foreground uppercase tracking-wide px-5 py-2.5">Company</th>
                <th className="text-left text-[11px] font-medium text-muted-foreground uppercase tracking-wide px-3 py-2.5">Role</th>
                <th className="text-left text-[11px] font-medium text-muted-foreground uppercase tracking-wide px-3 py-2.5">Status</th>
                <th className="text-left text-[11px] font-medium text-muted-foreground uppercase tracking-wide px-3 py-2.5 hidden sm:table-cell">Source</th>
                <th className="text-left text-[11px] font-medium text-muted-foreground uppercase tracking-wide px-3 py-2.5 hidden md:table-cell">Applied</th>
                <th className="w-10" />
              </tr>
            </thead>
            <tbody>
              {applications.map((app) => (
                <tr key={app.id} className="border-b border-border last:border-0 hover:bg-secondary/40 transition-colors">
                  <td className="px-5 py-3">
                    <Link href={`/applications/${app.id}`} className="flex items-center gap-2.5">
                      <CompanyAvatar name={app.company} size="sm" />
                      <span className="font-medium text-foreground">{app.company}</span>
                    </Link>
                  </td>
                  <td className="px-3 py-3 text-muted-foreground">{app.title}</td>
                  <td className="px-3 py-3">
                    <span className="inline-flex items-center gap-1.5">
                      <span className={`size-1.5 rounded-full ${STATUS_CONFIG[app.status].dot}`} />
                      <StatusBadge status={app.status} />
                    </span>
                  </td>
                  <td className="px-3 py-3 text-muted-foreground hidden sm:table-cell">{SOURCE_LABELS[app.source] || app.source}</td>
                  <td className="px-3 py-3 text-muted-foreground tabular-nums hidden md:table-cell">
                    {new Date(app.appliedAt).toISOString().split('T')[0]}
                  </td>
                  <td className="px-2 py-3">
                    <RowActions id={app.id} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
