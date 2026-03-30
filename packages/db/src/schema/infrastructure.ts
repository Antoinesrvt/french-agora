import {
  date,
  decimal,
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
} from 'drizzle-orm/pg-core'

export const infrastructureProjects = pgTable(
  'infrastructure_projects',
  {
    id: varchar('id', { length: 100 }).primaryKey(),
    name: varchar('name', { length: 500 }).notNull(),
    // rail | road | energy | digital | housing | water | other
    type: varchar('type', { length: 50 }).notNull(),
    // planned | in_progress | completed | abandoned | suspended
    status: varchar('status', { length: 30 }).notNull(),
    description: varchar('description', { length: 2000 }),
    region: varchar('region', { length: 100 }),
    department: varchar('department', { length: 100 }),
    commune: varchar('commune', { length: 200 }),
    lat: decimal('lat', { precision: 10, scale: 7 }),
    lng: decimal('lng', { precision: 10, scale: 7 }),
    budgetAllocated: decimal('budget_allocated', { precision: 20, scale: 2 }),
    budgetSpent: decimal('budget_spent', { precision: 20, scale: 2 }),
    startDate: date('start_date'),
    endDate: date('end_date'),
    // [{name, amount, type: state|region|eu|other}]
    financers: jsonb('financers').$type<InfraFinancer[]>(),
    sourceId: varchar('source_id', { length: 100 }),
    sourceName: varchar('source_name', { length: 100 }),
    rawData: jsonb('raw_data'),
    syncedAt: timestamp('synced_at').notNull().defaultNow(),
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (table) => [
    index('infra_type_idx').on(table.type),
    index('infra_status_idx').on(table.status),
    index('infra_region_idx').on(table.region),
  ],
)

export interface InfraFinancer {
  name: string
  amount: number
  type: 'state' | 'region' | 'eu' | 'other'
}

export type InfrastructureProject = typeof infrastructureProjects.$inferSelect
export type NewInfrastructureProject = typeof infrastructureProjects.$inferInsert
