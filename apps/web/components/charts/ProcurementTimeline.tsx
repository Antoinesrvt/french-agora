'use client'

import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts'
import { PALETTE } from '@agora/ui'

interface MonthStat {
  month: string
  count: number
  totalAmount: number
}

interface ProcurementTimelineProps {
  data: MonthStat[]
}

function formatM(v: number): string {
  if (v >= 1_000_000_000) return `${(v / 1_000_000_000).toFixed(1)} Md€`
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1)} M€`
  if (v >= 1_000) return `${(v / 1_000).toFixed(0)} k€`
  return `${v.toLocaleString('fr-FR')} €`
}

interface TooltipPayloadItem {
  name: string
  value: number
  color: string
}

interface CustomTooltipProps {
  active?: boolean
  label?: string
  payload?: TooltipPayloadItem[]
}

function CustomTooltip({ active, label, payload }: CustomTooltipProps) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border border-divider bg-surface px-3 py-2 text-xs shadow-md">
      <p className="mb-1 font-semibold text-foreground">{label}</p>
      {payload.map((entry) => (
        <p key={entry.name} className="text-default-500">
          {entry.name === 'Nombre de marchés' ? (
            <>
              Marchés :{' '}
              <span className="font-bold text-foreground">{Number(entry.value).toLocaleString('fr-FR')}</span>
            </>
          ) : (
            <>
              Montant : <span className="font-bold text-foreground">{formatM(Number(entry.value))}</span>
            </>
          )}
        </p>
      ))}
    </div>
  )
}

/**
 * Dual-axis composed chart: bar for total awarded amount + line for contract count per month.
 */
export function ProcurementTimeline({ data }: ProcurementTimelineProps) {
  if (!data.length) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-default-400">
        Aucune donnée disponible
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <ComposedChart data={data} margin={{ top: 8, right: 16, bottom: 40, left: 16 }}>
        <CartesianGrid strokeDasharray="4 4" stroke={PALETTE.border} vertical={false} />
        <XAxis
          dataKey="month"
          tick={{ fontSize: 11, fill: PALETTE.textMuted }}
          tickLine={false}
          axisLine={{ stroke: PALETTE.border }}
          angle={-45}
          textAnchor="end"
          height={60}
        />
        <YAxis
          yAxisId="amount"
          orientation="left"
          tick={{ fontSize: 11, fill: PALETTE.textMuted }}
          tickLine={false}
          axisLine={false}
          tickFormatter={(v) => formatM(Number(v))}
          width={64}
        />
        <YAxis
          yAxisId="count"
          orientation="right"
          tick={{ fontSize: 11, fill: PALETTE.textMuted }}
          tickLine={false}
          axisLine={false}
          tickFormatter={(v) => String(Math.round(Number(v)))}
          width={40}
        />
        <Tooltip content={<CustomTooltip />} />
        <Legend
          wrapperStyle={{ fontSize: 12, color: PALETTE.textSecondary, paddingTop: 8 }}
        />
        <Bar
          yAxisId="amount"
          dataKey="totalAmount"
          name="Montant total"
          fill={PALETTE.primary}
          opacity={0.7}
          radius={[2, 2, 0, 0]}
        />
        <Line
          yAxisId="count"
          dataKey="count"
          name="Nombre de marchés"
          stroke={PALETTE.vote.for}
          strokeWidth={2}
          dot={{ fill: PALETTE.vote.for, r: 3 }}
          activeDot={{ r: 5 }}
          type="monotone"
        />
      </ComposedChart>
    </ResponsiveContainer>
  )
}
