'use client'

import Link from 'next/link'
import { motion } from 'motion/react'
import { Card, CardContent } from '@/components/ui/card'
import { StatusSelect } from '@/components/status-select'
import { STATUS_CONFIG, STATUSES } from '@/lib/constants'
import type { Application } from '@/generated/prisma/client'

export function Pipeline({ applications }: { applications: Application[] }) {
  const grouped = STATUSES.reduce((acc, status) => {
    acc[status] = applications.filter(a => a.status === status)
    return acc
  }, {} as Record<string, Application[]>)

  return (
    <div className="flex gap-3 overflow-x-auto pb-4 min-h-[400px] -mx-4 px-4 sm:mx-0 sm:px-0">
      {STATUSES.map((status, colIdx) => (
        <motion.div
          key={status}
          className="flex-shrink-0 w-60"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: colIdx * 0.07, ease: 'easeOut' }}
        >
          <div className={`rounded-t-xl px-3 py-2.5 text-xs font-semibold uppercase tracking-wider flex items-center justify-between ${STATUS_CONFIG[status].color}`}>
            <span>{STATUS_CONFIG[status].label}</span>
            <span className="opacity-60">{grouped[status].length}</span>
          </div>
          <div className="border border-t-0 border-border rounded-b-xl p-2 space-y-2 min-h-[300px] bg-secondary/20">
            {grouped[status].length === 0 && (
              <p className="text-xs text-muted-foreground text-center py-8">Empty</p>
            )}
            {grouped[status].map((app, cardIdx) => (
              <motion.div
                key={app.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: colIdx * 0.07 + cardIdx * 0.05 + 0.15 }}
                whileHover={{ y: -2, transition: { duration: 0.15 } }}
              >
                <Card className="hover:border-primary/30 transition-colors">
                  <CardContent className="p-3 space-y-2">
                    <Link href={`/applications/${app.id}`} className="font-medium text-sm hover:text-primary transition-colors block">
                      {app.company}
                    </Link>
                    <p className="text-xs text-muted-foreground">{app.title}</p>
                    <StatusSelect id={app.id} currentStatus={app.status} />
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>
      ))}
    </div>
  )
}
