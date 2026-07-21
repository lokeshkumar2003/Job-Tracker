import { auth } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { SOURCE_LABELS, STATUS_CONFIG } from '@/lib/constants'
import * as XLSX from 'xlsx'

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return new Response('Unauthorized', { status: 401 })
  }

  const applications = await prisma.application.findMany({
    where: { userId: session.user.id },
    orderBy: { appliedAt: 'desc' },
  })

  const rows = applications.map(app => ({
    Company: app.company,
    'Job Title': app.title,
    Status: STATUS_CONFIG[app.status]?.label || app.status,
    Source: SOURCE_LABELS[app.source] || app.source,
    'Applied Date': app.appliedAt.toISOString().split('T')[0],
    URL: app.url || '',
    'Salary Min': app.salaryMin || '',
    'Salary Max': app.salaryMax || '',
    'Resume Version': app.resumeVersion || '',
    Notes: app.notes || '',
  }))

  const wb = XLSX.utils.book_new()
  const ws = XLSX.utils.json_to_sheet(rows)

  // Auto-size columns
  ws['!cols'] = Object.keys(rows[0] || {}).map(key => ({
    wch: Math.max(key.length, ...rows.map(r => String((r as any)[key]).length).slice(0, 50)) + 2,
  }))

  XLSX.utils.book_append_sheet(wb, ws, 'Applications')

  const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })

  return new Response(buf, {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="job-applications-${new Date().toISOString().split('T')[0]}.xlsx"`,
    },
  })
}
