'use client'

import { useTransition } from 'react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { updateApplicationStatus } from '@/app/actions'
import { STATUS_CONFIG, STATUSES } from '@/lib/constants'
import type { AppStatus } from '@/generated/prisma/client'

export function StatusSelect({ id, currentStatus }: { id: string; currentStatus: AppStatus }) {
  const [isPending, startTransition] = useTransition()

  return (
    <Select
      value={currentStatus}
      disabled={isPending}
      onValueChange={(value) => {
        startTransition(() => {
          updateApplicationStatus(id, value as AppStatus)
        })
      }}
    >
      <SelectTrigger className="w-[130px] h-8 text-xs">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {STATUSES.map(s => (
          <SelectItem key={s} value={s}>{STATUS_CONFIG[s].label}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
