import postgres from 'postgres'
import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

dotenv.config({ path: path.join(__dirname, '../../.env') })

const sql = postgres(process.env.DATABASE_URL!, { ssl: 'require' })

async function main() {
  console.log('Creating monthly_attendance table...')
  
  try {
    await sql`
      CREATE TABLE IF NOT EXISTS "monthly_attendance" (
        "id" serial PRIMARY KEY NOT NULL,
        "employee_id" integer NOT NULL,
        "month_year" varchar(7) NOT NULL,
        "data" jsonb DEFAULT '{}'::jsonb NOT NULL
      );
    `
    
    await sql`
      DO $$ BEGIN
       ALTER TABLE "monthly_attendance" ADD CONSTRAINT "monthly_attendance_employee_id_employees_id_fk" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE no action ON UPDATE no action;
      EXCEPTION
       WHEN duplicate_object THEN null;
      END $$;
    `
    
    await sql`
      CREATE UNIQUE INDEX IF NOT EXISTS "monthly_attendance_emp_month_idx" ON "monthly_attendance" ("employee_id","month_year");
    `
    
    console.log('Table created successfully!')
  } catch (error) {
    console.error('Error creating table:', error)
  } finally {
    await sql.end()
  }
}

main()
