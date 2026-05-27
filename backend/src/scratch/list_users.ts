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
    const res = await sql`SELECT id, name, email, role, is_verified FROM users;`
    console.log('USERS IN DB:')
    console.log(JSON.stringify(res, null, 2))
  } catch (e) {
    console.error('Error fetching users:', e)
  } finally {
    await sql.end()
  }
}

main()
