import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { DEFAULT_RESUME_LATEX } from '@/lib/resume-template'

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const resumes = await prisma.resume.findMany({
    where: { userId: session.user.id },
    orderBy: { updatedAt: 'desc' },
    select: {
      id: true,
      name: true,
      createdAt: true,
      updatedAt: true,
    },
  })

  return NextResponse.json({ resumes })
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await request.json().catch(() => ({}))
    const name = body.name?.trim() || 'My Resume'
    const initialData = body.data || { latex: DEFAULT_RESUME_LATEX }

    const created = await prisma.resume.create({
      data: {
        userId: session.user.id,
        name,
        data: initialData,
      },
    })

    return NextResponse.json({ resume: created }, { status: 201 })
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'Failed to create resume' }, { status: 500 })
  }
}
