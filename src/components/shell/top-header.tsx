'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Search, Bell, ChevronDown, LogOut, User, Menu, X } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu'
import { signOut } from '@/app/actions'
import { initials } from '@/lib/user-display'
import { NavList } from './nav-items'
import { SidebarBrand, SidebarFooter } from './sidebar'

export function TopHeader({ userName, userEmail }: { userName: string; userEmail: string }) {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  return (
    <header className="h-16 border-b border-border bg-card flex items-center gap-3 px-4 sm:px-6 sticky top-0 z-20">
      <button
        onClick={() => setMobileNavOpen(true)}
        className="md:hidden flex items-center justify-center size-9 -ml-1 rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors shrink-0"
        aria-label="Open menu"
      >
        <Menu className="size-5" strokeWidth={2} />
      </button>

      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/30" onClick={() => setMobileNavOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-sidebar flex flex-col shadow-xl">
            <div className="flex items-center justify-between">
              <SidebarBrand />
              <button
                onClick={() => setMobileNavOpen(false)}
                className="mr-4 flex items-center justify-center size-8 rounded-lg text-muted-foreground hover:bg-secondary shrink-0"
                aria-label="Close menu"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-3 py-4">
              <NavList onNavigate={() => setMobileNavOpen(false)} />
            </div>
            <SidebarFooter userName={userName} />
          </div>
        </div>
      )}

      <form
        className="flex-1 max-w-md"
        onSubmit={(e) => {
          e.preventDefault()
          router.push(`/applications?q=${encodeURIComponent(query)}`)
        }}
      >
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search companies, roles, or keywords…"
            className="h-9 w-full rounded-lg border border-border bg-secondary/60 pl-9 pr-14 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary focus:bg-card focus:ring-3 focus:ring-primary/10 transition-colors"
          />
          <kbd className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-medium text-muted-foreground bg-card border border-border rounded px-1.5 py-0.5">
            ⌘K
          </kbd>
        </div>
      </form>

      <div className="flex items-center gap-2 ml-auto">
        <DropdownMenu>
          <DropdownMenuTrigger className="flex items-center justify-center size-9 rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors">
            <Bell className="size-4" strokeWidth={2} />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64">
            <div className="px-1.5 py-1 text-xs font-medium text-muted-foreground">Notifications</div>
            <DropdownMenuSeparator />
            <p className="px-1.5 py-4 text-center text-xs text-muted-foreground">You&apos;re all caught up.</p>
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger className="flex items-center gap-2 rounded-lg pl-1 pr-2 py-1 hover:bg-secondary transition-colors">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-50 text-blue-700 text-[11px] font-semibold">
              {initials(userName)}
            </div>
            <span className="text-sm font-medium text-foreground hidden sm:inline">{userName}</span>
            <ChevronDown className="size-3.5 text-muted-foreground hidden sm:inline" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <div className="px-1.5 py-1.5">
              <div className="text-sm font-medium text-foreground">{userName}</div>
              <div className="text-xs text-muted-foreground truncate">{userEmail}</div>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => router.push('/settings')}>
              <User className="size-4" /> Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onClick={() => signOut()}>
              <LogOut className="size-4" /> Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
