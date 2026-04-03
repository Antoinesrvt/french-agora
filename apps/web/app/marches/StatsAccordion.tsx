'use client'

import { Accordion, AccordionItem, Card, CardBody } from '@/components/heroui'
import { ChevronDown } from 'lucide-react'
import { ProcurementBar } from '@/components/charts/ProcurementBar'
import { BuyersBar } from '@/components/charts/BuyersBar'
import { ContractTypeDonut } from '@/components/charts/ContractTypeDonut'

interface StatsAccordionProps {
  topSuppliers: {
    supplierName: string | null
    supplierSiret: string | null
    totalAmount: number
    contractCount: number
  }[]
  topBuyers: {
    buyerName: string | null
    buyerSiret: string | null
    totalAmount: number
    contractCount: number
  }[]
  byType: { type: string; count: number; totalAmount: number }[]
}

export function StatsAccordion({ topSuppliers, topBuyers, byType }: StatsAccordionProps) {
  return (
    <Accordion
      className="px-0"
      itemClasses={{
        base: 'border border-divider rounded-lg overflow-hidden',
        title: 'text-sm font-medium',
        trigger: 'px-6 py-4 data-[hover=true]:bg-default-50',
        content: 'px-6 pb-6 pt-0',
      }}
    >
      <AccordionItem
        key="stats"
        aria-label="Statistiques détaillées"
        title="Statistiques détaillées"
        startContent={<ChevronDown className="h-4 w-4 text-default-400" />}
        indicator={<span />}
      >
        <div className="flex flex-col gap-6">
          {/* 2-column grid: donut + suppliers bar */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card shadow="none" className="border border-divider">
              <CardBody className="gap-4 p-6">
                <p className="text-xs font-medium uppercase tracking-widest text-default-400">
                  Répartition par type de marché
                </p>
                <div className="h-[360px] w-full">
                  <ContractTypeDonut data={byType} />
                </div>
              </CardBody>
            </Card>

            <Card shadow="none" className="border border-divider">
              <CardBody className="gap-4 p-6">
                <p className="text-xs font-medium uppercase tracking-widest text-default-400">
                  Top 20 fournisseurs par montant
                </p>
                <div className="h-[480px] w-full">
                  {topSuppliers.length > 0 ? (
                    <ProcurementBar data={topSuppliers} />
                  ) : (
                    <div className="flex h-full items-center justify-center text-sm text-default-400">
                      Aucune donnée disponible
                    </div>
                  )}
                </div>
              </CardBody>
            </Card>
          </div>

          {/* BuyersBar full width */}
          <Card shadow="none" className="border border-divider">
            <CardBody className="gap-4 p-6">
              <p className="text-xs font-medium uppercase tracking-widest text-default-400">
                Top 20 acheteurs par montant
              </p>
              <div className="h-[480px] w-full">
                {topBuyers.length > 0 ? (
                  <BuyersBar data={topBuyers} />
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-default-400">
                    Aucune donnée disponible
                  </div>
                )}
              </div>
            </CardBody>
          </Card>
        </div>
      </AccordionItem>
    </Accordion>
  )
}
