import postgres from 'postgres'
import dotenv from 'dotenv'

dotenv.config()

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is not set in .env')
  process.exit(1)
}

const sql = postgres(process.env.DATABASE_URL)

async function main() {
  try {
    await sql`
      ALTER TABLE "employees" ADD COLUMN IF NOT EXISTS "joining_date" timestamp;
    `
    console.log('Column joining_date added or already exists.')
    console.log('Migration completed successfully!')
  } catch (e) {
    console.error('Error during migration:', e)
  } finally {
    await sql.end()
  }
}

main()
