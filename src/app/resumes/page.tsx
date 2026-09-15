import React from 'react'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import {
  Briefcase,
  FileText,
  Plus,
  ChevronLeft,
  Calendar,
  Layers,
  Trash2,
  Copy,
  ExternalLink,
} from 'lucide-react'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { AnimatedList, StaggerItem } from '@/components/animated'
import { DEFAULT_RESUME_LATEX } from '@/lib/resume-template'
import { revalidatePath } from 'next/cache'

export default async function ResumesDashboardPage() {
  const session = await auth()
  if (!session?.user?.id) {
    redirect('/login')
  }

  const userId = session.user.id
  let resumes = await prisma.resume.findMany({
    where: { userId },
    orderBy: { updatedAt: 'desc' },
  })

  // If user has zero resumes, create an initial default resume for them
  if (resumes.length === 0) {
    const created = await prisma.resume.create({
      data: {
        userId,
        name: 'My Master Resume',
        data: { latex: DEFAULT_RESUME_LATEX },
      },
    })
    resumes = [created]
  }

  async function createNewResume() {
    'use server'
    const s = await auth()
    if (!s?.user?.id) throw new Error('Unauthorized')

    const newResume = await prisma.resume.create({
      data: {
        userId: s.user.id,
        name: `Resume ${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`,
        data: { latex: DEFAULT_RESUME_LATEX },
      },
    })

    revalidatePath('/resumes')
    redirect(`/resumes/${newResume.id}`)
  }

  async function deleteResumeAction(formData: FormData) {
    'use server'
    const s = await auth()
    if (!s?.user?.id) throw new Error('Unauthorized')
    const resumeId = formData.get('resumeId') as string
    if (!resumeId) return

    await prisma.resume.deleteMany({
      where: { id: resumeId, userId: s.user.id },
    })
    revalidatePath('/resumes')
  }

  async function duplicateResumeAction(formData: FormData) {
    'use server'
    const s = await auth()
    if (!s?.user?.id) throw new Error('Unauthorized')
    const resumeId = formData.get('resumeId') as string
    if (!resumeId) return

    const source = await prisma.resume.findFirst({
      where: { id: resumeId, userId: s.user.id },
    })
    if (!source) return

    const newResume = await prisma.resume.create({
      data: {
        userId: s.user.id,
        name: `${source.name} (Copy)`,
        data: source.data as any,
      },
    })

    revalidatePath('/resumes')
    redirect(`/resumes/${newResume.id}`)
  }

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Header */}
      <AnimatedList delay={0}>
        <header className="border-b border-border/50 bg-card/50 backdrop-blur-sm sticky top-0 z-10">
          <div className="container mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link href="/dashboard">
                <Button
                  variant="ghost"
                  size="sm"
                  className="gap-1.5 text-muted-foreground hover:text-foreground -ml-2"
                >
                  <ChevronLeft className="size-4" />
                  <span className="hidden sm:inline">Dashboard</span>
                </Button>
              </Link>
              <div className="h-4 w-px bg-border/60" />
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 border border-primary/20">
                  <FileText className="size-4 text-primary" />
                </div>
                <h1 className="text-lg font-semibold tracking-tight">Resume Builder</h1>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <form action={createNewResume}>
                <Button size="sm" type="submit" className="gap-1.5 shadow-sm">
                  <Plus className="size-3.5" strokeWidth={2.5} />
                  <span>Create Resume</span>
                </Button>
              </form>
            </div>
          </div>
        </header>
      </AnimatedList>

      {/* Main Content */}
      <main className="container mx-auto px-4 sm:px-6 py-8 flex-1 max-w-6xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-foreground">Your Resumes</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Create, edit, customize layouts, and export single-page PDFs.
            </p>
          </div>
        </div>

        {/* Resumes Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {resumes.map((r, i) => {
            const latex: string = (r.data as any)?.latex || ''
            // Scope to the header block — \color{greytext} also appears in the
            // \entryheader definition, which would otherwise match "#2".
            const header = latex.match(/\\begin\{center\}([\s\S]*?)\\end\{center\}/)?.[1] || ''
            const clean = (s?: string) =>
              s?.replace(/\\textbar\\?/g, '|').replace(/---/g, '—').replace(/\\[a-zA-Z]+/g, '').trim()
            const roleTitle = clean(header.match(/\\color\{greytext\}\s*([^}]+)\}/)?.[1]) || 'LaTeX resume'
            const lineCount = latex ? latex.split('\n').length : 0

            return (
              <StaggerItem key={r.id} index={i}>
                <Card className="group hover:border-primary/40 hover:shadow-lg transition-all bg-card/60 backdrop-blur-sm border-border/70 overflow-hidden flex flex-col justify-between h-full">
                  <CardContent className="p-5 space-y-4">
                    {/* Top Row: Title & Badge */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1 min-w-0">
                        <Link
                          href={`/resumes/${r.id}`}
                          className="font-semibold text-base text-foreground group-hover:text-primary transition-colors block truncate"
                        >
                          {r.name}
                        </Link>
                        <p className="text-xs text-muted-foreground truncate">{roleTitle}</p>
                      </div>
                      <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-secondary border border-border/80 text-muted-foreground shrink-0">
                        LaTeX
                      </span>
                    </div>

                    {/* Miniature Preview Card */}
                    <Link
                      href={`/resumes/${r.id}`}
                      className="block w-full h-32 bg-[#0d0d0f] rounded-lg p-3 border border-border/60 shadow-inner overflow-hidden relative cursor-pointer group-hover:ring-2 group-hover:ring-primary/20 transition-all select-none"
                    >
                      <pre className="text-[7px] leading-[1.35] font-mono text-slate-400 pointer-events-none whitespace-pre-wrap break-all">
                        {latex.slice(0, 420) || '% empty document'}
                      </pre>
                      <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#0d0d0f] to-transparent" />
                      <span className="absolute bottom-1.5 right-2 text-[8px] text-muted-foreground">
                        {lineCount} lines
                      </span>
                    </Link>

                    {/* Metadata & Actions */}
                    <div className="pt-2 border-t border-border/40 flex items-center justify-between text-xs text-muted-foreground">
                      <div className="flex items-center gap-1.5 text-[11px]">
                        <Calendar className="size-3 text-muted-foreground" />
                        <span>{new Date(r.updatedAt).toLocaleDateString()}</span>
                      </div>

                      <div className="flex items-center gap-1">
                        <form action={duplicateResumeAction}>
                          <input type="hidden" name="resumeId" value={r.id} />
                          <button
                            type="submit"
                            title="Duplicate resume"
                            className="p-1.5 rounded hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
                          >
                            <Copy className="size-3.5" />
                          </button>
                        </form>

                        {resumes.length > 1 && (
                          <form action={deleteResumeAction}>
                            <input type="hidden" name="resumeId" value={r.id} />
                            <button
                              type="submit"
                              title="Delete resume"
                              className="p-1.5 rounded hover:bg-red-500/10 text-muted-foreground hover:text-red-400 transition-colors"
                            >
                              <Trash2 className="size-3.5" />
                            </button>
                          </form>
                        )}

                        <Link href={`/resumes/${r.id}`}>
                          <Button size="xs" variant="default" className="h-7 text-xs px-2.5 ml-1">
                            Edit
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </StaggerItem>
            )
          })}
        </div>
      </main>
    </div>
  )
}
