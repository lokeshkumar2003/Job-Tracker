'use client'

import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import { ChevronDown } from 'lucide-react'

export function RangeSelect({
  param,
  value,
  options,
}: {
  param: string
  value: string
  options: { value: string; label: string }[]
}) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => {
          const params = new URLSearchParams(searchParams.toString())
          params.set(param, e.target.value)
          router.push(`${pathname}?${params.toString()}#analytics`, { scroll: false })
        }}
        className="appearance-none rounded-lg border border-border bg-card pl-2.5 pr-7 py-1.5 text-xs font-medium text-foreground outline-none hover:bg-secondary/60 cursor-pointer"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 size-3 text-muted-foreground pointer-events-none" />
    </div>
  )
}
