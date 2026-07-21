'use client'

import { useActionState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { STATUS_CONFIG, STATUSES, SOURCE_LABELS, SOURCES } from '@/lib/constants'

interface Props {
  action: (formData: FormData) => Promise<void>
  defaultValues?: Record<string, any>
}

export function ApplicationForm({ action, defaultValues }: Props) {
  async function handleAction(_prev: string | null, formData: FormData) {
    try {
      await action(formData)
      return null
    } catch (e: any) {
      return e.message || 'Something went wrong'
    }
  }

  const [error, formAction, isPending] = useActionState(handleAction, null)

  return (
    <form action={formAction} className="space-y-6 max-w-2xl">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="company" className="text-sm text-muted-foreground">Company *</Label>
          <Input id="company" name="company" required defaultValue={defaultValues?.company} className="h-10 bg-secondary border-border" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="title" className="text-sm text-muted-foreground">Job Title *</Label>
          <Input id="title" name="title" required defaultValue={defaultValues?.title} className="h-10 bg-secondary border-border" />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label className="text-sm text-muted-foreground">Source</Label>
          <Select name="source" defaultValue={defaultValues?.source || 'other'}>
            <SelectTrigger className="h-10 bg-secondary border-border">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SOURCES.map(s => (
                <SelectItem key={s} value={s}>{SOURCE_LABELS[s]}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label className="text-sm text-muted-foreground">Status</Label>
          <Select name="status" defaultValue={defaultValues?.status || 'applied'}>
            <SelectTrigger className="h-10 bg-secondary border-border">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STATUSES.map(s => (
                <SelectItem key={s} value={s}>{STATUS_CONFIG[s].label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="url" className="text-sm text-muted-foreground">Job URL</Label>
        <Input id="url" name="url" type="url" placeholder="https://..." defaultValue={defaultValues?.url || ''} className="h-10 bg-secondary border-border" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="salary_min" className="text-sm text-muted-foreground">Salary Min</Label>
          <Input id="salary_min" name="salary_min" type="number" placeholder="e.g. 80000" defaultValue={defaultValues?.salary_min || ''} className="h-10 bg-secondary border-border" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="salary_max" className="text-sm text-muted-foreground">Salary Max</Label>
          <Input id="salary_max" name="salary_max" type="number" placeholder="e.g. 120000" defaultValue={defaultValues?.salary_max || ''} className="h-10 bg-secondary border-border" />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="applied_at" className="text-sm text-muted-foreground">Date Applied</Label>
          <Input id="applied_at" name="applied_at" type="date" defaultValue={defaultValues?.applied_at || new Date().toISOString().split('T')[0]} className="h-10 bg-secondary border-border" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="resume_version" className="text-sm text-muted-foreground">Resume Version</Label>
          <Input id="resume_version" name="resume_version" placeholder="e.g. v3-frontend" defaultValue={defaultValues?.resume_version || ''} className="h-10 bg-secondary border-border" />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes" className="text-sm text-muted-foreground">Notes</Label>
        <Textarea id="notes" name="notes" rows={3} placeholder="Any notes about this application..." defaultValue={defaultValues?.notes || ''} className="bg-secondary border-border" />
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}

      <Button type="submit" disabled={isPending} className="h-10">
        {isPending ? 'Saving...' : defaultValues ? 'Update Application' : 'Add Application'}
      </Button>
    </form>
  )
}
