'use client'

import Link from 'next/link'
import { motion } from 'motion/react'
import { Briefcase } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { StatusBadge } from '@/components/status-badge'
import { StatusSelect } from '@/components/status-select'
import { SOURCE_LABELS } from '@/lib/constants'
import type { Application } from '@/generated/prisma/client'

export function ApplicationList({ applications }: { applications: Application[] }) {
  if (applications.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-secondary border border-border mb-4">
              <Briefcase className="size-7 text-muted-foreground" />
            </div>
            <p className="text-lg font-medium">No applications yet</p>
            <p className="text-sm text-muted-foreground mt-1 mb-4">Start tracking your job search</p>
            <Link href="/applications/new" className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
              Add your first application
            </Link>
          </CardContent>
        </Card>
      </motion.div>
    )
  }

  return (
    <>
      {/* Desktop table */}
      <motion.div
        className="hidden md:block"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
      >
        <Card className="overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-secondary/50">
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-4 py-3">Company</th>
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-4 py-3">Title</th>
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-4 py-3">Status</th>
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-4 py-3">Source</th>
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-4 py-3">Applied</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {applications.map((app, i) => (
                <motion.tr
                  key={app.id}
                  className="hover:bg-secondary/30 transition-colors"
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: 0.15 + i * 0.04 }}
                >
                  <td className="px-4 py-3">
                    <Link href={`/applications/${app.id}`} className="font-medium hover:text-primary transition-colors">
                      {app.company}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">{app.title}</td>
                  <td className="px-4 py-3">
                    <StatusSelect id={app.id} currentStatus={app.status} />
                  </td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">{SOURCE_LABELS[app.source] || app.source}</td>
                  <td className="px-4 py-3 text-sm text-muted-foreground tabular-nums">{new Date(app.appliedAt).toISOString().split('T')[0]}</td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </Card>
      </motion.div>

      {/* Mobile cards */}
      <div className="md:hidden space-y-2">
        {applications.map((app, i) => (
          <motion.div
            key={app.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: i * 0.05 }}
          >
            <Link href={`/applications/${app.id}`}>
              <Card className="hover:border-primary/30 transition-colors">
                <CardContent className="p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{app.company}</span>
                    <StatusBadge status={app.status} />
                  </div>
                  <p className="text-sm text-muted-foreground">{app.title}</p>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{SOURCE_LABELS[app.source] || app.source}</span>
                    <span className="tabular-nums">{new Date(app.appliedAt).toISOString().split('T')[0]}</span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          </motion.div>
        ))}
      </div>
    </>
  )
}
