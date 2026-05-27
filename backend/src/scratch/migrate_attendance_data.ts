import postgres from 'postgres'
import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

dotenv.config({ path: path.join(__dirname, '../../.env') })

const sql = postgres(process.env.DATABASE_URL!, { ssl: 'require' })

async function main() {
  console.log('Starting migration from attendance to monthly_attendance...')
  
  try {
    // 1. Fetch all old records
    const oldRecords = await sql`SELECT * FROM attendance`
    console.log(`Found ${oldRecords.length} old records.`)

    if (oldRecords.length === 0) {
      console.log('No records found to migrate.')
      return
    }

    // 2. Group records by employee and month
    const grouped: Record<string, { employeeId: number, monthYear: string, data: any }> = {}

    oldRecords.forEach(record => {
      const dateStr = record.date // YYYY-MM-DD
      const monthYear = dateStr.substring(0, 7) // YYYY-MM
      const day = dateStr.split('-')[2] // DD
      const empId = record.employee_id

      const key = `${empId}_${monthYear}`

      if (!grouped[key]) {
        grouped[key] = {
          employeeId: empId,
          monthYear: monthYear,
          data: {}
        }
      }

      grouped[key].data[day] = {
        status: record.status,
        checkIn: record.check_in,
        checkOut: record.check_out
      }
    })

    const newRows = Object.values(grouped)
    console.log(`Consolidated into ${newRows.length} monthly rows.`)

    // 3. Insert into monthly_attendance
    for (const row of newRows) {
      await sql`
        INSERT INTO monthly_attendance (employee_id, month_year, data)
        VALUES (${row.employeeId}, ${row.monthYear}, ${sql.json(row.data)})
        ON CONFLICT (employee_id, month_year) 
        DO UPDATE SET data = monthly_attendance.data || EXCLUDED.data
      `
    }

    console.log('Migration completed successfully!')
  } catch (error) {
    console.error('Migration failed:', error)
  } finally {
    await sql.end()
  }
}

main()
