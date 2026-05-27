import postgres from 'postgres'
import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

dotenv.config({ path: path.join(__dirname, '../../.env') })

const sql = postgres(process.env.DATABASE_URL!, { ssl: 'require' })

async function main() {
  console.log('Creating document templates and generated documents tables...')
  
  try {
    // 1. Create document_templates table
    await sql`
      CREATE TABLE IF NOT EXISTS "document_templates" (
        "id" serial PRIMARY KEY NOT NULL,
        "title" varchar(255) NOT NULL,
        "category" varchar(50) DEFAULT 'all' NOT NULL,
        "content" text NOT NULL,
        "fields_schema" jsonb DEFAULT '[]'::jsonb NOT NULL,
        "background_color" varchar(100) DEFAULT 'bg-slate-100' NOT NULL,
        "usage_count" integer DEFAULT 0 NOT NULL,
        "is_system" boolean DEFAULT false NOT NULL,
        "created_by" integer,
        "created_at" timestamp DEFAULT now() NOT NULL,
        "updated_at" timestamp DEFAULT now() NOT NULL
      );
    `
    console.log('Document templates table created or already exists.')

    // 2. Create generated_documents table
    await sql`
      CREATE TABLE IF NOT EXISTS "generated_documents" (
        "id" serial PRIMARY KEY NOT NULL,
        "template_id" integer,
        "employee_id" integer,
        "title" varchar(255) NOT NULL,
        "filled_data" jsonb DEFAULT '{}'::jsonb NOT NULL,
        "status" varchar(20) DEFAULT 'draft' NOT NULL,
        "pdf_url" text,
        "created_by" integer NOT NULL,
        "created_at" timestamp DEFAULT now() NOT NULL,
        "updated_at" timestamp DEFAULT now() NOT NULL
      );
    `
    console.log('Generated documents table created or already exists.')

    // 3. Create Constraints (Foreign keys)
    console.log('Adding constraints and foreign keys...')
    
    await sql`
      DO $$ BEGIN
        ALTER TABLE "document_templates" ADD CONSTRAINT "document_templates_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL;
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `

    await sql`
      DO $$ BEGIN
        ALTER TABLE "generated_documents" ADD CONSTRAINT "generated_documents_template_id_fk" FOREIGN KEY ("template_id") REFERENCES "document_templates"("id") ON DELETE SET NULL;
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `

    await sql`
      DO $$ BEGIN
        ALTER TABLE "generated_documents" ADD CONSTRAINT "generated_documents_employee_id_fk" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE CASCADE;
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `

    await sql`
      DO $$ BEGIN
        ALTER TABLE "generated_documents" ADD CONSTRAINT "generated_documents_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL;
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `

    // 4. Create Indexes
    console.log('Creating database indexes...')
    
    await sql`
      CREATE UNIQUE INDEX IF NOT EXISTS "doc_template_title_idx" ON "document_templates" ("title");
    `
    await sql`
      CREATE INDEX IF NOT EXISTS "doc_template_category_idx" ON "document_templates" ("category");
    `
    await sql`
      CREATE INDEX IF NOT EXISTS "gen_doc_emp_idx" ON "generated_documents" ("employee_id");
    `
    await sql`
      CREATE INDEX IF NOT EXISTS "gen_doc_template_idx" ON "generated_documents" ("template_id");
    `
    await sql`
      CREATE INDEX IF NOT EXISTS "gen_doc_status_date_idx" ON "generated_documents" ("status", "created_at" DESC);
    `

    console.log('All document tables, foreign keys, and indexes configured successfully!')
  } catch (error) {
    console.error('Error establishing database structures:', error)
  } finally {
    await sql.end()
  }
}

main()
