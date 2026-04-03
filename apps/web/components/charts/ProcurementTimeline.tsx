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

function formatAmount(v: number): string {
  if (v >= 1_000_000_000) return `${(v / 1_000_000_000).toFixed(1).replace('.', ',')} Md€`
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1).replace('.', ',')} M€`
  if (v >= 1_000) return `${(v / 1_000).toFixed(0)} k€`
  return `${v.toFixed(0)} €`
}

interface TooltipPayloadItem {
  name: string
  value: number
  color: string
  dataKey: string
}

interface CustomTooltipProps {
  active?: boolean
  label?: string
  payload?: TooltipPayloadItem[]
}

function CustomTooltip({ active, label, payload }: CustomTooltipProps) {
  if (!active || !payload?.length) return null

  const amountEntry = payload.find((e) => e.dataKey === 'totalAmount')
  const countEntry = payload.find((e) => e.dataKey === 'count')

  return (
    <div className="rounded-lg border border-divider bg-surface px-3 py-2 text-xs shadow-md min-w-[160px]">
      <p className="mb-2 font-semibold text-foreground border-b border-divider pb-1">{label}</p>
      {amountEntry && (
        <p className="flex items-center gap-1 text-default-500 mb-1">
          <span
            className="inline-block w-2 h-2 rounded-sm shrink-0"
            style={{ backgroundColor: PALETTE.primary }}
          />
          Montant :{' '}
          <span className="font-bold text-foreground">{formatAmount(Number(amountEntry.value))}</span>
        </p>
      )}
      {countEntry && (
        <p className="flex items-center gap-1 text-default-500">
          <span
            className="inline-block w-2 h-2 rounded-full shrink-0"
            style={{ backgroundColor: PALETTE.vote.for }}
          />
          Marchés :{' '}
          <span className="font-bold text-foreground">{Number(countEntry.value).toLocaleString('fr-FR')}</span>
        </p>
      )}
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
      <ComposedChart data={data} margin={{ top: 8, right: 56, bottom: 40, left: 24 }}>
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
          tick={{ fontSize: 11, fill: PALETTE.primary }}
          tickLine={false}
          axisLine={{ stroke: PALETTE.primary, strokeOpacity: 0.4 }}
          tickFormatter={(v) => formatAmount(Number(v))}
          width={72}
          label={{
            value: 'Montant (M€)',
            angle: -90,
            position: 'insideLeft',
            offset: -8,
            style: { fontSize: 11, fill: PALETTE.primary, textAnchor: 'middle' },
          }}
        />
        <YAxis
          yAxisId="count"
          orientation="right"
          tick={{ fontSize: 11, fill: PALETTE.vote.for }}
          tickLine={false}
          axisLine={{ stroke: PALETTE.vote.for, strokeOpacity: 0.4 }}
          tickFormatter={(v) => String(Math.round(Number(v)))}
          width={48}
          label={{
            value: 'Nombre de marchés',
            angle: 90,
            position: 'insideRight',
            offset: -8,
            style: { fontSize: 11, fill: PALETTE.vote.for, textAnchor: 'middle' },
          }}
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
          isAnimationActive={false}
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
          isAnimationActive={false}
        />
      </ComposedChart>
    </ResponsiveContainer>
  )
}
