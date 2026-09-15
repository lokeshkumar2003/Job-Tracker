import { Sidebar } from './sidebar'
import { TopHeader } from './top-header'

export function AppShell({
  userName,
  userEmail,
  children,
}: {
  userName: string
  userEmail: string
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar userName={userName} />
      <div className="md:pl-60">
        <TopHeader userName={userName} userEmail={userEmail} />
        <main className="p-4 sm:p-6">{children}</main>
      </div>
    </div>
  )
}
