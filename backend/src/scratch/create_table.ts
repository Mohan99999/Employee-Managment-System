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
      CREATE TABLE IF NOT EXISTS "attendance" (
        "id" serial PRIMARY KEY NOT NULL,
        "employee_id" integer NOT NULL,
        "date" text NOT NULL,
        "status" varchar(2) NOT NULL
      );
    `
    console.log('Table attendance created or already exists.')

    try {
      await sql`
        ALTER TABLE "attendance" ADD CONSTRAINT "attendance_employee_id_employees_id_fk" FOREIGN KEY ("employee_id") REFERENCES "public"."employees"("id") ON DELETE no action ON UPDATE no action;
      `
      console.log('Foreign key constraint added.')
    } catch (e: any) {
      if (e.code === '42710') {
        console.log('Foreign key constraint already exists.')
      } else {
        throw e
      }
    }

    try {
      await sql`
        CREATE UNIQUE INDEX "attendance_emp_date_idx" ON "attendance" USING btree ("employee_id","date");
      `
      console.log('Unique index created.')
    } catch (e: any) {
      if (e.code === '42710') {
        console.log('Unique index already exists.')
      } else {
        throw e
      }
    }

    console.log('Migration completed successfully!')
  } catch (e) {
    console.error('Error during migration:', e)
  } finally {
    await sql.end()
  }
}

main()
