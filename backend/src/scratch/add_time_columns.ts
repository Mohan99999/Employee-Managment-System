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
      ALTER TABLE "attendance" ADD COLUMN IF NOT EXISTS "check_in" text;
    `
    await sql`
      ALTER TABLE "attendance" ADD COLUMN IF NOT EXISTS "check_out" text;
    `
    console.log('Columns check_in and check_out added or already exist.')
    console.log('Migration completed successfully!')
  } catch (e) {
    console.error('Error during migration:', e)
  } finally {
    await sql.end()
  }
}

main()
