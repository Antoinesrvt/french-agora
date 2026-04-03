'use client'

import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend, Label } from 'recharts'
import { PALETTE } from '@agora/ui'

interface TypeStat {
  type: string | null
  count: number
  totalAmount: number
}

interface ContractTypeDonutProps {
  data: TypeStat[]
}

function formatM(v: number): string {
  if (v >= 1_000_000_000) return `${(v / 1_000_000_000).toFixed(1)} Md€`
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1)} M€`
  if (v >= 1_000) return `${(v / 1_000).toFixed(0)} k€`
  return `${v.toLocaleString('fr-FR')} €`
}

/** Map DECP type codes to French labels */
function typeLabel(type: string | null): string {
  switch (type) {
    case 'works':
      return 'Travaux'
    case 'supplies':
      return 'Fournitures'
    case 'services':
      return 'Services'
    default:
      return type ?? 'Autre'
  }
}

const TYPE_COLORS: Record<string, string> = {
  works: PALETTE.primary,
  supplies: PALETTE.vote.for,
  services: PALETTE.vote.abstention,
  default: PALETTE.textMuted,
}

interface TooltipPayload {
  payload: {
    type: string | null
    totalAmount: number
    count: number
    pct: number
  }
}

interface CustomTooltipProps {
  active?: boolean
  payload?: TooltipPayload[]
}

function CustomTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload?.length) return null
  const d = payload[0]?.payload
  if (!d) return null
  return (
    <div className="rounded-lg border border-divider bg-surface px-3 py-2 text-xs shadow-md">
      <p className="font-semibold text-foreground mb-1">{typeLabel(d.type)}</p>
      <p className="text-default-500">
        Marchés :{' '}
        <span className="font-bold text-foreground">{Number(d.count).toLocaleString('fr-FR')}</span>
        <span className="ml-1 text-default-400">({d.pct.toFixed(1)} %)</span>
      </p>
      <p className="text-default-500">
        Montant : <span className="font-bold text-foreground">{formatM(Number(d.totalAmount))}</span>
      </p>
    </div>
  )
}

interface CenterLabelProps {
  viewBox?: { cx: number; cy: number }
  total: number
}

function CenterLabel({ viewBox, total }: CenterLabelProps) {
  const { cx = 0, cy = 0 } = viewBox ?? {}
  return (
    <>
      <text
        x={cx}
        y={cy - 6}
        textAnchor="middle"
        dominantBaseline="middle"
        style={{ fontSize: 22, fontWeight: 700, fill: PALETTE.textPrimary }}
      >
        {total.toLocaleString('fr-FR')}
      </text>
      <text
        x={cx}
        y={cy + 16}
        textAnchor="middle"
        dominantBaseline="middle"
        style={{ fontSize: 11, fill: 'var(--heroui-default-500, #888)' }}
      >
        marchés
      </text>
    </>
  )
}

/**
 * Donut chart showing procurement contract type breakdown.
 * Uses recharts PieChart (available in deps).
 */
export function ContractTypeDonut({ data }: ContractTypeDonutProps) {
  if (!data.length) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-default-400">
        Aucune donnée disponible
      </div>
    )
  }

  const totalContracts = data.reduce((sum, d) => sum + Number(d.count), 0)

  const chartData = data.map((d) => ({
    ...d,
    name: typeLabel(d.type),
    value: Number(d.count),
    totalAmount: Number(d.totalAmount),
    color: TYPE_COLORS[d.type ?? 'default'] ?? PALETTE.textMuted,
    pct: totalContracts > 0 ? (Number(d.count) / totalContracts) * 100 : 0,
  }))

  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={chartData}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="45%"
          innerRadius="50%"
          outerRadius="75%"
          paddingAngle={2}
          strokeWidth={0}
          isAnimationActive={false}
        >
          {chartData.map((entry, index) => (
            <Cell key={index} fill={entry.color} />
          ))}
          <Label
            position="center"
            content={<CenterLabel total={totalContracts} />}
          />
        </Pie>
        <Tooltip content={<CustomTooltip />} />
        <Legend
          iconType="circle"
          iconSize={10}
          wrapperStyle={{ fontSize: 12, color: PALETTE.textSecondary }}
          formatter={(value, entry) => {
            const pct = (entry.payload as { pct?: number } | undefined)?.pct
            return pct !== undefined ? `${value} (${pct.toFixed(1)} %)` : value
          }}
        />
      </PieChart>
    </ResponsiveContainer>
  )
}
