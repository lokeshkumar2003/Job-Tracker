import { NextRequest } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { tailorLatex, repairLatex, checkIntegrity } from '@/lib/resume-ai'
import { compileLatex } from '@/lib/latex'

export const maxDuration = 300

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session?.user?.id) return new Response('Unauthorized', { status: 401 })

  const { id } = await params
  const resume = await prisma.resume.findFirst({ where: { id, userId: session.user.id } })
  if (!resume) return new Response('Resume not found', { status: 404 })

  const { latex, jobDescription } = await req.json().catch(() => ({}))
  const source = latex ?? (resume.data as any)?.latex
  if (!source || !jobDescription?.trim()) {
    return Response.json({ error: 'LaTeX source and job description are both required.' }, { status: 400 })
  }

  try {
    let tailored = await tailorLatex(source, jobDescription)

    // Models produce broken LaTeX often enough that one repair pass is worth it.
    let compiled = await compileLatex(tailored)
    let repaired = false
    if (!compiled.ok) {
      tailored = await repairLatex(tailored, compiled.log)
      compiled = await compileLatex(tailored)
      repaired = true
    }

    return Response.json({
      latex: tailored,
      compiles: compiled.ok,
      repaired,
      log: compiled.ok ? '' : compiled.log,
      warnings: checkIntegrity(source, tailored),
    })
  } catch (e: any) {
    const msg = /fetch failed|ECONNREFUSED|ENOTFOUND/i.test(e.message || '')
      ? 'Could not reach OpenRouter. Check your internet connection.'
      : e.message || 'Tailoring failed'
    return Response.json({ error: msg }, { status: 502 })
  }
}
