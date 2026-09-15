import React from 'react'
import { notFound, redirect } from 'next/navigation'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { LatexEditor } from '@/components/resume-builder/latex-editor'
import { DEFAULT_RESUME_LATEX } from '@/lib/resume-template'

export default async function ResumeEditorPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const session = await auth()
  if (!session?.user?.id) redirect('/login')

  const { id } = await params
  const resume = await prisma.resume.findFirst({
    where: { id, userId: session.user.id },
  })

  if (!resume) notFound()

  const latex = (resume.data as any)?.latex || DEFAULT_RESUME_LATEX

  return (
    <LatexEditor
      resumeId={resume.id}
      initialLatex={latex}
      initialName={resume.name || 'My Resume'}
    />
  )
}
