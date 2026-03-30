'use client'

import { ResponsiveBar } from '@nivo/bar'
import { nivoTheme } from '@/lib/nivo-theme'
import { PALETTE } from '@agora/ui'

interface ProgramData {
  program: string
  allocatedCp: number
}

interface BudgetProgramBarProps {
  data: ProgramData[]
}

function formatEuros(value: number): string {
  if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(1)} Md€`
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(0)} M€`
  return `${value.toLocaleString('fr-FR')} €`
}

function truncate(s: string, max: number): string {
  return s.length > max ? `${s.slice(0, max)}…` : s
}

/**
 * Horizontal bar chart showing program breakdown for a selected ministry.
 * Height adapts to the number of programs (min 300px, max 600px).
 */
export function BudgetProgramBar({ data }: BudgetProgramBarProps) {
  const height = Math.min(600, Math.max(300, data.length * 35))

  const chartData = data.map((d) => ({
    program: truncate(d.program ?? 'Programme inconnu', 40),
    allocatedCp: Number(d.allocatedCp ?? 0),
  }))

  return (
    <div style={{ height }}>
      <ResponsiveBar
        data={chartData}
        keys={['allocatedCp']}
        indexBy="program"
        layout="horizontal"
        theme={nivoTheme}
        margin={{ top: 8, right: 80, bottom: 40, left: 260 }}
        padding={0.3}
        colors={[PALETTE.primary]}
        borderRadius={2}
        axisLeft={{
          tickSize: 0,
          tickPadding: 8,
          renderTick: ({ x, y, value }) => (
            <g transform={`translate(${x},${y})`}>
              <text
                x={-8}
                textAnchor="end"
                dominantBaseline="central"
                style={{
                  fontSize: 11,
                  fill: PALETTE.textSecondary,
                  fontFamily: 'Inter, system-ui, sans-serif',
                }}
              >
                {String(value)}
              </text>
            </g>
          ),
        }}
        axisBottom={{
          tickSize: 4,
          tickPadding: 4,
          format: (v) => formatEuros(Number(v)),
        }}
        label={(d) => formatEuros(Number(d.value))}
        labelSkipWidth={60}
        labelTextColor={PALETTE.surface}
        tooltip={({ indexValue, value }) => (
          <div className="rounded-lg border border-divider bg-surface px-3 py-2 text-xs shadow-md">
            <p className="font-semibold text-foreground">{indexValue}</p>
            <p className="text-default-500">
              Prévu CP : <span className="font-medium text-foreground">{formatEuros(Number(value))}</span>
            </p>
          </div>
        )}
      />
    </div>
  )
}
