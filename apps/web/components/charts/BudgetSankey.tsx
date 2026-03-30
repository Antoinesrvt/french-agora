'use client'

import { ResponsiveSankey } from '@nivo/sankey'
import type { SankeyNodeDatum, DefaultNode, DefaultLink } from '@nivo/sankey'
import { nivoTheme } from '@/lib/nivo-theme'
import { PALETTE } from '@agora/ui'
import type { SankeyNode, SankeyLink } from '@/lib/queries/budget'

interface BudgetSankeyProps {
  nodes: SankeyNode[]
  links: SankeyLink[]
}

function formatM(value: number): string {
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)} Md€`
  return `${value.toFixed(0)} M€`
}

// Domain names that map to the middle "investment domains" column
const DOMAIN_NODES = new Set([
  'Écologie & Énergie',
  'Numérique',
  'Logement',
  'Transports & Mobilité',
  'Enseignement',
  'Sécurité',
  'Compétitivité',
  'Agriculture',
  'Santé & Social',
  'Cohésion sociale',
])

// Channel names that map to the right "spending channels" column
const CHANNEL_NODES = new Set([
  'France Relance (Infra)',
  'Marchés travaux',
  'Marchés numériques',
  'Marchés ingénierie',
  'Marchés maintenance',
  'Marchés services',
  'Marchés divers',
])

function getNodeColor(id: string): string {
  if (CHANNEL_NODES.has(id)) {
    // Success greens
    return PALETTE.vote.for
  }
  if (DOMAIN_NODES.has(id)) {
    // Warm amber
    return PALETTE.vote.abstention
  }
  // Ministry = primary (France blue)
  return PALETTE.primary
}

function NodeTooltip({ node }: { node: SankeyNodeDatum<DefaultNode, DefaultLink> }) {
  return (
    <div className="rounded-lg border border-divider bg-surface px-3 py-2 text-xs shadow-md">
      <p className="font-semibold text-foreground">{node.id}</p>
      <p className="text-default-500">
        Flux total :{' '}
        <span className="font-medium text-foreground">{formatM(node.value)}</span>
      </p>
    </div>
  )
}

/**
 * Sankey flow diagram: Budget ministries → Investment domains → Spending channels.
 * Values are in millions of euros.
 * This is a heuristic visualization.
 */
export function BudgetSankey({ nodes, links }: BudgetSankeyProps) {
  if (nodes.length === 0 || links.length === 0) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-default-400">
        Données insuffisantes pour afficher le diagramme de flux.
      </div>
    )
  }

  return (
    <ResponsiveSankey
      data={{ nodes, links }}
      margin={{ top: 20, right: 160, bottom: 20, left: 160 }}
      align="justify"
      colors={(node) => getNodeColor(node.id as string)}
      nodeOpacity={1}
      nodeHoverOpacity={1}
      nodeThickness={18}
      nodeSpacing={24}
      nodeBorderWidth={0}
      linkOpacity={0.4}
      linkHoverOpacity={0.7}
      linkBlendMode="multiply"
      enableLinkGradient={true}
      labelPosition="outside"
      labelOrientation="horizontal"
      labelPadding={16}
      labelTextColor={{ from: 'color', modifiers: [['darker', 1]] }}
      theme={nivoTheme}
      nodeTooltip={NodeTooltip}
    />
  )
}
