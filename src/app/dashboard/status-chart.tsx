'use client'

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { STATUS_CONFIG } from '@/lib/constants'
import type { StatusSlice } from '@/lib/dashboard-metrics'

export function StatusChart({ slices, total }: { slices: StatusSlice[]; total: number }) {
  const data = slices.map((s) => ({
    ...s,
    label: STATUS_CONFIG[s.status as keyof typeof STATUS_CONFIG]?.label ?? s.status,
    hex: STATUS_CONFIG[s.status as keyof typeof STATUS_CONFIG]?.hex ?? '#94A3B8',
  }))

  return (
    <div className="flex items-center gap-4">
      <div className="relative w-[140px] h-[140px] shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data.length ? data : [{ label: 'None', count: 1, hex: '#F1F5F9' }]}
              dataKey="count"
              nameKey="label"
              innerRadius={44}
              outerRadius={64}
              paddingAngle={data.length > 1 ? 2 : 0}
              stroke="none"
            >
              {(data.length ? data : [{ hex: '#F1F5F9' }]).map((d, i) => (
                <Cell key={i} fill={d.hex} />
              ))}
            </Pie>
            {data.length > 0 && (
              <Tooltip
                contentStyle={{ borderRadius: 8, border: '1px solid #E5E7EB', fontSize: 12 }}
                formatter={(value, _name, entry) => [`${value} (${(entry.payload as any).pct.toFixed(1)}%)`, (entry.payload as any).label]}
              />
            )}
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-xl font-semibold text-foreground tabular-nums">{total}</span>
          <span className="text-[10px] text-muted-foreground">Applications</span>
        </div>
      </div>

      <div className="flex-1 space-y-2 min-w-0">
        {data.length === 0 && <p className="text-xs text-muted-foreground">No data yet</p>}
        {data.map((d) => (
          <div key={d.status} className="flex items-center justify-between gap-2 text-xs">
            <span className="flex items-center gap-1.5 min-w-0">
              <span className="size-2 rounded-full shrink-0" style={{ backgroundColor: d.hex }} />
              <span className="text-foreground truncate">{d.label}</span>
            </span>
            <span className="text-muted-foreground shrink-0 tabular-nums">
              {d.count} · {d.pct.toFixed(0)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
