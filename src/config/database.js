const { Pool } = require('pg')
require('dotenv').config()

let pool = null

function getPool() {
  if (pool) return pool

  if (process.env.DATABASE_URL) {
    pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } })
  } else {
    pool = new Pool({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 5432,
      database: process.env.DB_NAME || 'mediprotect',
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres',
    })
  }

  pool.on('error', (err) => {
    console.error('Error en el pool de PostgreSQL:', err)
  })

  return pool
}

module.exports = { getPool }
