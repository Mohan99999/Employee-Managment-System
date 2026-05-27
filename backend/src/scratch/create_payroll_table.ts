import postgres from 'postgres'
import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

dotenv.config({ path: path.join(__dirname, '../../.env') })

const sql = postgres(process.env.DATABASE_URL!, { ssl: 'require' })

async function main() {
  console.log('Creating payroll table...')
  
  try {
    await sql`
      CREATE TABLE IF NOT EXISTS "payroll" (
        "id" serial PRIMARY KEY NOT NULL,
        "employee_id" integer NOT NULL,
        "month_year" varchar(7) NOT NULL,
        "total_working_days" integer NOT NULL,
        "days_worked" double precision NOT NULL,
        "base_salary" integer NOT NULL,
        "gross_salary" integer NOT NULL,
        "pf" integer NOT NULL,
        "tds" integer NOT NULL,
        "net_salary" integer NOT NULL,
        "status" varchar(20) DEFAULT 'draft' NOT NULL,
        "processed_at" timestamp DEFAULT now()
      );
    `
    
    await sql`
      DO $$ BEGIN
       ALTER TABLE "payroll" ADD CONSTRAINT "payroll_employee_id_employees_id_fk" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE no action ON UPDATE no action;
      EXCEPTION
       WHEN duplicate_object THEN null;
      END $$;
    `
    
    await sql`
      CREATE UNIQUE INDEX IF NOT EXISTS "payroll_emp_month_idx" ON "payroll" ("employee_id","month_year");
    `
    
    console.log('Payroll table created successfully!')
  } catch (error) {
    console.error('Error creating table:', error)
  } finally {
    await sql.end()
  }
}

main()
