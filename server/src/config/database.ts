import { drizzle } from 'drizzle-orm/better-sqlite3'
import Database from 'better-sqlite3'
import path from 'path'
import { fileURLToPath } from 'url'
import * as schema from '../db/schema/index.js'
import { logger } from '../utils/logger.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const dbPath = path.resolve(__dirname, '../../insureone.db')

const sqlite = new Database(dbPath)
sqlite.pragma('journal_mode = WAL')
sqlite.pragma('foreign_keys = ON')

logger.info(`SQLite database opened at ${dbPath}`)

export const db = drizzle(sqlite, { schema })
export type DB = typeof db
export { sqlite }
