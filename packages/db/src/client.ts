import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import * as schema from './schema/index.js'

const connectionString =
  process.env['DATABASE_URL'] ?? 'postgresql://agora:agora@localhost:5432/agora'

// Single connection pool shared across the process
const sql = postgres(connectionString, {
  max: 10,
  idle_timeout: 20,
  connect_timeout: 10,
})

export const db = drizzle(sql, { schema })

export type Database = typeof db
