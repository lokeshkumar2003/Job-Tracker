'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Briefcase,
  MessageSquare,
  Send,
  FileText,
  BarChart3,
  Settings,
} from 'lucide-react'
import { cn } from '@/lib/utils'

export const NAV = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, match: (p: string) => p === '/dashboard' },
  { href: '/applications', label: 'Applications', icon: Briefcase, match: (p: string) => p === '/applications' },
  { href: '/applications?status=interview', label: 'Interviews', icon: MessageSquare, match: () => false },
  { href: '/applications?status=offer', label: 'Offers', icon: Send, match: () => false },
  { href: '/resumes', label: 'Resumes', icon: FileText, match: (p: string) => p.startsWith('/resumes') },
  { href: '/dashboard#analytics', label: 'Analytics', icon: BarChart3, match: () => false },
  { href: '/settings', label: 'Settings', icon: Settings, match: (p: string) => p === '/settings' },
]

export function NavList({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname()

  return (
    <nav className="space-y-0.5">
      {NAV.map((item) => {
        const active = item.match(pathname)
        const Icon = item.icon
        return (
          <Link
            key={item.label}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              'flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
              active
                ? 'bg-[var(--sidebar-primary)] text-[var(--sidebar-primary-foreground)]'
                : 'text-slate-600 hover:bg-sidebar-accent hover:text-foreground'
            )}
          >
            <Icon className="size-4" strokeWidth={2} />
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}
