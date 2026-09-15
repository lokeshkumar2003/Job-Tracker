import Link from 'next/link'
import { Briefcase } from 'lucide-react'
import { NavList } from './nav-items'
import { initials } from '@/lib/user-display'

export function Sidebar({ userName }: { userName: string }) {
  return (
    <aside className="hidden md:flex md:w-60 md:flex-col md:fixed md:inset-y-0 border-r border-sidebar-border bg-sidebar">
      <SidebarBrand />
      <div className="flex-1 overflow-y-auto px-3 py-4">
        <NavList />
      </div>
      <SidebarFooter userName={userName} />
    </aside>
  )
}

export function SidebarBrand() {
  return (
    <div className="h-16 flex items-center gap-2.5 px-5 border-b border-sidebar-border shrink-0">
      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900">
        <Briefcase className="size-4 text-white" strokeWidth={2} />
      </div>
      <div className="leading-tight">
        <p className="text-sm font-heading font-semibold text-foreground">Job Tracker</p>
        <p className="text-[11px] text-muted-foreground">Apply. Track. Grow.</p>
      </div>
    </div>
  )
}

export function SidebarFooter({ userName }: { userName: string }) {
  return (
    <div className="p-3 space-y-3 border-t border-sidebar-border shrink-0">
      <div className="rounded-xl bg-slate-50 border border-slate-200/70 px-3.5 py-3">
        <p className="text-xs text-slate-500 italic leading-snug">
          &ldquo;A better opportunity is always ahead.&rdquo;
        </p>
      </div>
      <Link href="/settings" className="flex items-center gap-2.5 px-1 py-1 rounded-lg hover:bg-sidebar-accent transition-colors">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-50 text-blue-700 text-xs font-semibold shrink-0">
          {initials(userName)}
        </div>
        <div className="min-w-0">
          <p className="text-xs font-medium text-foreground truncate">{userName}</p>
          <p className="text-[11px] text-muted-foreground">View profile</p>
        </div>
      </Link>
    </div>
  )
}
