import {
  createDataGouvClient,
  createDataGouvStaticClient,
  getDecpResourceUrl,
  fetchProcurementPage,
} from '@agora/connector-data-gouv'
import { db, procurementContracts } from '@agora/db'
import { sql } from 'drizzle-orm'
import { logger } from '../logger'
import type { DecpContract } from '@agora/connector-data-gouv'

const JOB = 'sync-procurement'

// Department code → region code mapping (INSEE)
const DEPT_TO_REGION: Record<string, string> = {
  '01': '84', '02': '32', '03': '84', '04': '93', '05': '93', '06': '93',
  '07': '84', '08': '44', '09': '76', '10': '44', '11': '76', '12': '76',
  '13': '93', '14': '28', '15': '84', '16': '75', '17': '75', '18': '24',
  '19': '75', '21': '27', '22': '53', '23': '75', '24': '75', '25': '27',
  '26': '84', '27': '28', '28': '24', '29': '53', '30': '76', '31': '76',
  '32': '76', '33': '75', '34': '76', '35': '53', '36': '24', '37': '24',
  '38': '84', '39': '27', '40': '75', '41': '24', '42': '84', '43': '84',
  '44': '52', '45': '24', '46': '76', '47': '75', '48': '76', '49': '52',
  '50': '28', '51': '44', '52': '44', '53': '52', '54': '44', '55': '44',
  '56': '53', '57': '44', '58': '27', '59': '32', '60': '32', '61': '28',
  '62': '32', '63': '84', '64': '75', '65': '76', '66': '76', '67': '44',
  '68': '44', '69': '84', '70': '27', '71': '27', '72': '52', '73': '84',
  '74': '84', '75': '11', '76': '28', '77': '11', '78': '11', '79': '75',
  '80': '32', '81': '76', '82': '76', '83': '93', '84': '93', '85': '52',
  '86': '75', '87': '75', '88': '44', '89': '27', '90': '27', '91': '11',
  '92': '11', '93': '11', '94': '11', '95': '11',
}

function normalizeContract(raw: DecpContract) {
  // Handle both flat (legacy) and nested 2026 structure: titulaires[0].titulaire.id
  const titulaireEntry = raw.titulaires?.[0]
  const titulaire = titulaireEntry?.titulaire ?? titulaireEntry

  const supplierSiret = titulaire?.id?.replace(/\D/g, '').slice(0, 14) ?? null
  const supplierName = titulaire?.denominationSociale ?? (supplierSiret ? `SIRET ${supplierSiret}` : null)

  const buyerSiret = raw.acheteur?.id?.replace(/\D/g, '').slice(0, 14) ?? null
  const buyerName = raw.acheteur?.nom ?? (buyerSiret ? `SIRET ${buyerSiret}` : 'Inconnu')

  const lieuCode = raw.lieuExecution?.code
  const deptCode = lieuCode?.slice(0, 2)
  const region = deptCode ? (DEPT_TO_REGION[deptCode] ?? null) : null

  return {
    id: raw.id,
    buyerName,
    buyerSiret,
    buyerType: null,
    supplierName,
    supplierSiret,
    amount: raw.montant != null ? String(raw.montant) : null,
    description: raw.objet?.slice(0, 500) ?? null,
    type: raw.nature ?? null,
    procedure: raw.procedure ?? null,
    awardDate: raw.dateNotification?.slice(0, 10) ?? null,
    duration: raw.dureeMois ? `${raw.dureeMois} mois` : null,
    region,
    department: deptCode ?? null,
    cpv: raw.codeCPV?.slice(0, 20) ?? null,
    cpvLabel: null,
    rawData: raw as unknown as Record<string, unknown>,
    syncedAt: new Date(),
  }
}

export async function syncProcurement(): Promise<void> {
  logger.info(JOB, 'Starting procurement (DECP) sync')

  const apiClient = createDataGouvClient()
  const staticClient = createDataGouvStaticClient()

  try {
    const url = await getDecpResourceUrl(apiClient)
    logger.info(JOB, `Downloading DECP resource from ${url}`)

    const contracts = await fetchProcurementPage(staticClient, url)
    logger.info(JOB, `Fetched ${contracts.length} contracts from DECP`)

    // Upsert in chunks of 500
    const CHUNK = 500
    let upserted = 0

    for (let i = 0; i < contracts.length; i += CHUNK) {
      const chunk = contracts.slice(i, i + CHUNK)
      // Deduplicate by ID within chunk — DECP files sometimes contain duplicate contract IDs
      const seen = new Set<string>()
      const values = chunk.map(normalizeContract).filter((v) => {
        if (seen.has(v.id)) return false
        seen.add(v.id)
        return true
      })

      await db
        .insert(procurementContracts)
        .values(values)
        .onConflictDoUpdate({
          target: procurementContracts.id,
          set: {
            amount: sql`excluded.amount`,
            description: sql`excluded.description`,
            supplierName: sql`excluded.supplier_name`,
            supplierSiret: sql`excluded.supplier_siret`,
            rawData: sql`excluded.raw_data`,
            syncedAt: sql`excluded.synced_at`,
          },
        })

      upserted += chunk.length

      if (upserted % 5000 === 0) {
        logger.info(JOB, `Progress: ${upserted}/${contracts.length} contracts upserted`)
      }
    }

    logger.info(JOB, `Procurement sync complete — ${upserted} contracts upserted`)
  } catch (err) {
    logger.error(JOB, 'Procurement sync failed', err instanceof Error ? err.message : String(err))
  }
}
