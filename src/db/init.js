const fs = require('fs')
const path = require('path')
require('dotenv').config({ path: path.join(__dirname, '../../.env') })

async function initDB() {
  // Para Supabase la base ya existe, conectamos directo
  const { Pool } = require('pg')

  const pool = process.env.DATABASE_URL
    ? new Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } })
    : new Pool({
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 5432,
        database: process.env.DB_NAME || 'mediprotect',
        user: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD || 'postgres',
      })

  const client = await pool.connect()
  try {
    const schemaPath = path.join(__dirname, 'schema.sql')
    const schema = fs.readFileSync(schemaPath, 'utf-8')
    await client.query(schema)
    console.log('Esquema de base de datos aplicado.')

    const seedPath = path.join(__dirname, 'seed.sql')
    const seed = fs.readFileSync(seedPath, 'utf-8')
    await client.query(seed)
    console.log('Datos iniciales insertados.')

    console.log('Inicialización completada.')
  } catch (err) {
    console.error('Error al inicializar:', err.message)
  } finally {
    client.release()
    await pool.end()
  }
}

initDB().catch(err => {
  console.error('Error inicializando la base de datos:', err)
  process.exit(1)
})
