import { Low } from 'lowdb'
import { JSONFile } from 'lowdb/node'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'
import { mkdirSync } from 'fs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const dataDir = join(__dirname, '../data')
mkdirSync(dataDir, { recursive: true })

const adapter = new JSONFile(join(dataDir, 'db.json'))
const db = new Low(adapter, { scans: [] })

export async function initDB() {
  await db.read()
  db.data ||= { scans: [] }
  await db.write()
  console.log('✅ Database initialized (lowdb)')
}

export async function saveScan(scan) {
  await db.read()
  db.data.scans.unshift({
    ...scan,
    created_at: new Date().toISOString()
  })
  await db.write()
}

export async function getHistory(limit = 20) {
  await db.read()
  return db.data.scans.slice(0, limit)
}

export async function getScanById(id) {
  await db.read()
  return db.data.scans.find(s => s.id === id) || null
}
