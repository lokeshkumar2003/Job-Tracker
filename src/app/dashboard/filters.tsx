'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useCallback, useState, useRef } from 'react'
import { Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { STATUS_CONFIG, STATUSES, SOURCE_LABELS, SOURCES } from '@/lib/constants'

export function Filters({ basePath = '/dashboard' }: { basePath?: string }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [query, setQuery] = useState(searchParams.get('q') || '')
  const timerRef = useRef<ReturnType<typeof setTimeout>>(null)

  const updateParam = useCallback((key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString())
    if (value && value !== 'all') {
      params.set(key, value)
    } else {
      params.delete(key)
    }
    router.push(`${basePath}?${params.toString()}`)
  }, [router, searchParams, basePath])

  return (
    <div className="flex flex-col sm:flex-row gap-2">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
        <Input
          placeholder="Search..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            if (timerRef.current) clearTimeout(timerRef.current)
            timerRef.current = setTimeout(() => updateParam('q', e.target.value), 300)
          }}
          className="pl-9 h-9 sm:w-56 bg-secondary border-border"
        />
      </div>
      <Select value={searchParams.get('status') || 'all'} onValueChange={v => updateParam('status', v)}>
        <SelectTrigger className="sm:w-36 h-9 bg-secondary border-border">
          <SelectValue placeholder="All Statuses" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Statuses</SelectItem>
          {STATUSES.map(s => (
            <SelectItem key={s} value={s}>{STATUS_CONFIG[s].label}</SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select value={searchParams.get('source') || 'all'} onValueChange={v => updateParam('source', v)}>
        <SelectTrigger className="sm:w-36 h-9 bg-secondary border-border">
          <SelectValue placeholder="All Sources" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Sources</SelectItem>
          {SOURCES.map(s => (
            <SelectItem key={s} value={s}>{SOURCE_LABELS[s]}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
