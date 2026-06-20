require('dotenv').config({ path: require('path').join(__dirname, '../../.env') })
const { Pool } = require('pg')

async function check() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } })

  const schemas = await pool.query("SELECT schema_name FROM information_schema.schemata")
  console.log('Schemas:', schemas.rows.map(s => s.schema_name).join(', '))

  const tables = await pool.query(
    "SELECT table_schema, table_name FROM information_schema.tables WHERE table_schema NOT IN ('pg_catalog','information_schema') ORDER BY table_schema, table_name"
  )
  console.log('Tables:')
  tables.rows.forEach(t => console.log('  ' + t.table_schema + '.' + t.table_name))

  const poolCount = await pool.query("SELECT count(*) FROM pg_stat_activity WHERE state = 'active'")
  console.log('Active connections:', poolCount.rows[0].count)

  await pool.end()
}

check().catch(e => { console.error('Check error:', e.message); process.exit(1) })
