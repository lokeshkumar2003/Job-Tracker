'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { Check } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { updateUserName } from '@/app/actions'

export function NameForm({ initialName }: { initialName: string }) {
  const [name, setName] = useState(initialName)
  const [saved, setSaved] = useState(false)
  const [isPending, startTransition] = useTransition()
  const { update } = useSession()
  const router = useRouter()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    startTransition(async () => {
      const savedName = await updateUserName(name)
      await update({ name: savedName || null })
      router.refresh() // re-render the server-rendered shell (sidebar/header) with the new session
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 max-w-sm">
      <div className="space-y-1.5">
        <Label htmlFor="name" className="text-xs font-semibold text-foreground">Full name</Label>
        <Input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Lokesh Kumar R"
          className="h-10"
        />
        <p className="text-xs text-muted-foreground">Shown in the sidebar, header, and dashboard greeting.</p>
      </div>
      <Button type="submit" size="sm" disabled={isPending} className="gap-1.5">
        {saved ? <Check className="size-3.5" /> : null}
        {isPending ? 'Saving…' : saved ? 'Saved' : 'Save name'}
      </Button>
    </form>
  )
}
