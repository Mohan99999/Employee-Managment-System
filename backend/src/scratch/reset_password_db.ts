import postgres from 'postgres'
import dotenv from 'dotenv'
import bcrypt from 'bcrypt'

dotenv.config()

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is not set in .env')
  process.exit(1)
}

const sql = postgres(process.env.DATABASE_URL)

async function main() {
  try {
    const password = 'password123'
    const hash = await bcrypt.hash(password, 10)
    
    // Update Mohan (id 8) and check other verified users
    const res = await sql`
      UPDATE users 
      SET password = ${hash}, is_verified = true 
      WHERE email = 'valaparlamohan123@gmail.com'
      RETURNING id, name, email;
    `
    console.log('PASSWORD RESET FOR USERS:')
    console.log(JSON.stringify(res, null, 2))
  } catch (e) {
    console.error('Error resetting password:', e)
  } finally {
    await sql.end()
  }
}

main()
