import { Badge } from '@/components/ui/badge'
import { STATUS_CONFIG } from '@/lib/constants'
import type { AppStatus } from '@/generated/prisma/client'

export function StatusBadge({ status }: { status: AppStatus }) {
  const config = STATUS_CONFIG[status]
  return (
    <Badge variant="outline" className={config.color}>
      {config.label}
    </Badge>
  )
}
