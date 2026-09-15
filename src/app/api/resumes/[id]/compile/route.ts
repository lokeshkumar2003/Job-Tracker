import { NextRequest } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { compileLatex } from '@/lib/latex'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session?.user?.id) return new Response('Unauthorized', { status: 401 })

  const { id } = await params
  const resume = await prisma.resume.findFirst({ where: { id, userId: session.user.id } })
  if (!resume) return new Response('Resume not found', { status: 404 })

  const body = await req.json().catch(() => ({}))
  const latex = body.latex ?? (resume.data as any)?.latex
  if (!latex) {
    return Response.json({ ok: false, log: 'No LaTeX source to compile.' }, { status: 400 })
  }

  const result = await compileLatex(latex)

  if (!result.ok || !result.pdf) {
    return Response.json({ ok: false, log: result.log }, { status: 422 })
  }

  const name = (resume.name || 'Resume').replace(/[^a-zA-Z0-9_-]/g, '_')

  return new Response(new Uint8Array(result.pdf), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="${name}.pdf"`,
      'X-Page-Count': String(result.pages ?? 1),
    },
  })
}
