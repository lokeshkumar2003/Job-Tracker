'use client'

import { motion } from 'motion/react'
import { Briefcase, MessageSquare, PartyPopper, MailX } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import type { Application } from '@/generated/prisma/client'

const ICONS = [Briefcase, MessageSquare, PartyPopper, MailX]

export function Stats({ applications }: { applications: Application[] }) {
  const total = applications.length
  const interviews = applications.filter(a => a.status === 'interview').length
  const offers = applications.filter(a => a.status === 'offer' || a.status === 'accepted').length
  const rejected = applications.filter(a => a.status === 'rejected' || a.status === 'ghosted').length

  const stats = [
    { label: 'Total Applied', value: total, color: 'text-blue-400' },
    { label: 'Interviews', value: interviews, color: 'text-violet-400' },
    { label: 'Offers', value: offers, color: 'text-emerald-400' },
    { label: 'Rejected', value: rejected, color: 'text-red-400' },
  ]

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {stats.map((s, i) => {
        const Icon = ICONS[i]
        return (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.4, delay: i * 0.08, ease: 'easeOut' }}
          >
            <Card className="h-full">
              <CardContent className="pt-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{s.label}</p>
                  <Icon className={`size-5 ${s.color}`} />
                </div>
                <motion.p
                  className="text-3xl font-bold mt-1 tracking-tight"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.5, delay: 0.3 + i * 0.08 }}
                >
                  {s.value}
                </motion.p>
              </CardContent>
            </Card>
          </motion.div>
        )
      })}
    </div>
  )
}
