import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'
import { AppShell } from '@/components/shell/app-shell'
import { NameForm } from './name-form'
import { displayName } from '@/lib/user-display'

export default async function SettingsPage() {
  const session = await auth()
  if (!session?.user?.id) redirect('/login')

  const name = displayName(session.user.name, session.user.email!)

  return (
    <AppShell userName={name} userEmail={session.user.email!}>
      <div className="max-w-2xl space-y-6">
        <div>
          <h1 className="text-2xl font-heading font-semibold tracking-tight text-foreground">Settings</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage your account details.</p>
        </div>

        <div className="rounded-xl border border-border bg-card p-5 space-y-5">
          <div>
            <h2 className="text-sm font-semibold text-foreground mb-1">Profile</h2>
            <p className="text-xs text-muted-foreground mb-4">Your email is used to sign in and can&apos;t be changed here.</p>
            <div className="space-y-1.5 max-w-sm mb-5">
              <span className="text-xs font-semibold text-foreground">Email</span>
              <p className="h-10 flex items-center px-3 rounded-lg border border-border bg-secondary/50 text-sm text-muted-foreground">
                {session.user.email}
              </p>
            </div>
            <NameForm initialName={session.user.name ?? ''} />
          </div>
        </div>
      </div>
    </AppShell>
  )
}
