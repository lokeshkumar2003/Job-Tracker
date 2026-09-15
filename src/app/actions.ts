'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { auth, signOut as authSignOut } from '@/lib/auth'
import { prisma } from '@/lib/db'
import type { AppStatus, AppSource } from '@/generated/prisma/client'

async function getUserId() {
  const session = await auth()
  if (!session?.user?.id) throw new Error('Not authenticated')
  return session.user.id
}

export async function createApplication(formData: FormData) {
  const userId = await getUserId()

  const str = (key: string) => { const v = formData.get(key) as string; return v?.trim() || null }
  const num = (key: string) => { const v = formData.get(key) as string; return v?.trim() ? Number(v) : null }

  const data = {
    userId,
    company: (formData.get('company') as string).trim(),
    title: (formData.get('title') as string).trim(),
    status: (formData.get('status') as AppStatus) || 'applied',
    source: (formData.get('source') as AppSource) || 'other',
    url: str('url'),
    salaryMin: num('salary_min'),
    salaryMax: num('salary_max'),
    notes: str('notes'),
    resumeVersion: str('resume_version'),
    appliedAt: str('applied_at') ? new Date(formData.get('applied_at') as string) : new Date(),
  }

  console.log('Creating application with data:', JSON.stringify(data, null, 2))

  const app = await prisma.application.create({ data })

  // Log initial status
  await prisma.statusHistory.create({
    data: { applicationId: app.id, fromStatus: null, toStatus: app.status },
  })

  revalidatePath('/dashboard')
  redirect('/dashboard')
}

export async function updateApplication(id: string, formData: FormData) {
  const userId = await getUserId()

  const existing = await prisma.application.findFirst({ where: { id, userId } })
  if (!existing) throw new Error('Not found')

  const newStatus = formData.get('status') as AppStatus

  const updated = await prisma.application.update({
    where: { id },
    data: {
      company: formData.get('company') as string,
      title: formData.get('title') as string,
      status: newStatus,
      source: formData.get('source') as AppSource,
      url: (formData.get('url') as string) || null,
      salaryMin: formData.get('salary_min') ? Number(formData.get('salary_min')) : null,
      salaryMax: formData.get('salary_max') ? Number(formData.get('salary_max')) : null,
      notes: (formData.get('notes') as string) || null,
      resumeVersion: (formData.get('resume_version') as string) || null,
      appliedAt: formData.get('applied_at') ? new Date(formData.get('applied_at') as string) : existing.appliedAt,
    },
  })

  // Log status change if changed
  if (existing.status !== newStatus) {
    await prisma.statusHistory.create({
      data: { applicationId: id, fromStatus: existing.status, toStatus: newStatus },
    })
  }

  revalidatePath('/dashboard')
  revalidatePath(`/applications/${id}`)
  redirect(`/applications/${id}`)
}

export async function updateApplicationStatus(id: string, status: AppStatus) {
  const userId = await getUserId()

  const existing = await prisma.application.findFirst({ where: { id, userId } })
  if (!existing) throw new Error('Not found')

  if (existing.status !== status) {
    await prisma.application.update({ where: { id }, data: { status } })
    await prisma.statusHistory.create({
      data: { applicationId: id, fromStatus: existing.status, toStatus: status },
    })
  }

  revalidatePath('/dashboard')
  revalidatePath(`/applications/${id}`)
}

export async function deleteApplication(id: string) {
  const userId = await getUserId()

  const existing = await prisma.application.findFirst({ where: { id, userId } })
  if (!existing) throw new Error('Not found')

  await prisma.application.delete({ where: { id } })
  revalidatePath('/dashboard')
  redirect('/dashboard')
}

export async function createApplicationFromResume(data: {
  company: string
  title: string
  url?: string
  resumeVersion?: string
}) {
  const userId = await getUserId()

  const app = await prisma.application.create({
    data: {
      userId,
      company: data.company,
      title: data.title,
      status: 'applied',
      source: 'other',
      url: data.url || null,
      resumeVersion: data.resumeVersion || null,
      appliedAt: new Date(),
    },
  })

  await prisma.statusHistory.create({
    data: { applicationId: app.id, fromStatus: null, toStatus: 'applied' },
  })

  revalidatePath('/dashboard')
  return app.id
}

export async function signOut() {
  await authSignOut({ redirectTo: '/login' })
}

export async function updateUserName(name: string) {
  const userId = await getUserId()
  const trimmed = name.trim()
  await prisma.user.update({ where: { id: userId }, data: { name: trimmed || null } })
  revalidatePath('/settings')
  return trimmed
}
