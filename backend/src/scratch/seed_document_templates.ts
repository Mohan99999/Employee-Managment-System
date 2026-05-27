import postgres from 'postgres'
import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

dotenv.config({ path: path.join(__dirname, '../../.env') })

const sql = postgres(process.env.DATABASE_URL!, { ssl: 'require' })

const templates = [
  {
    title: 'Offer letter',
    category: 'onboarding',
    content: 'Dear {{employee_name}},\n\nWe are pleased to offer you the position of {{role}} at Acne Co. Your starting salary will be ₹{{salary}} per annum...',
    fields_schema: JSON.stringify([
      { name: 'employee_name', type: 'text', label: 'Employee Name' },
      { name: 'role', type: 'text', label: 'Role' },
      { name: 'salary', type: 'number', label: 'Salary (₹)' },
      { name: 'company', type: 'text', label: 'Company Name' },
      { name: 'manager', type: 'text', label: 'Signatory Name' }
    ]),
    background_color: 'bg-gradient-to-br from-green-500/10 to-green-500/20 border-green-500/30 text-green-700',
    usage_count: 14,
    is_system: true
  },
  {
    title: 'Appointment letter',
    category: 'onboarding',
    content: 'Dear {{employee_name}},\n\nWith reference to your acceptance of our offer, we are pleased to appoint you as {{role}} at Acne Co. starting from {{joining_date}}...',
    fields_schema: JSON.stringify([
      { name: 'employee_name', type: 'text', label: 'Employee Name' },
      { name: 'role', type: 'text', label: 'Role' },
      { name: 'joining_date', type: 'date', label: 'Joining Date' },
      { name: 'company', type: 'text', label: 'Company Name' },
      { name: 'manager', type: 'text', label: 'Signatory Name' }
    ]),
    background_color: 'bg-white border-black/10 text-black',
    usage_count: 12,
    is_system: true
  },
  {
    title: 'Relieving letter',
    category: 'offboarding',
    content: 'Dear {{employee_name}},\n\nThis is to confirm that your resignation has been accepted and you are relieved of your duties as {{role}} at Acne Co. as of {{resignation_date}}...',
    fields_schema: JSON.stringify([
      { name: 'employee_name', type: 'text', label: 'Employee Name' },
      { name: 'role', type: 'text', label: 'Role' },
      { name: 'resignation_date', type: 'date', label: 'Relieving Date' },
      { name: 'company', type: 'text', label: 'Company Name' },
      { name: 'manager', type: 'text', label: 'Signatory Name' }
    ]),
    background_color: 'bg-gradient-to-br from-yellow-500/10 to-yellow-500/20 border-yellow-500/30 text-yellow-700',
    usage_count: 3,
    is_system: true
  },
  {
    title: 'Experience cert.',
    category: 'offboarding',
    content: 'TO WHOMSOEVER IT MAY CONCERN\n\nThis is to certify that {{employee_name}} was employed as {{role}} at Acne Co. from {{joining_date}} to {{resignation_date}}...',
    fields_schema: JSON.stringify([
      { name: 'employee_name', type: 'text', label: 'Employee Name' },
      { name: 'role', type: 'text', label: 'Role' },
      { name: 'joining_date', type: 'date', label: 'Start Date' },
      { name: 'resignation_date', type: 'date', label: 'End Date' },
      { name: 'company', type: 'text', label: 'Company Name' },
      { name: 'manager', type: 'text', label: 'Signatory Name' }
    ]),
    background_color: 'bg-white border-black/10 text-black',
    usage_count: 8,
    is_system: true
  },
  {
    title: 'Salary revision',
    category: 'pay',
    content: 'Dear {{employee_name}},\n\nWe are pleased to inform you that your compensation package is being revised. Effective {{effective_date}}, your new base salary will be ₹{{new_salary}}...',
    fields_schema: JSON.stringify([
      { name: 'employee_name', type: 'text', label: 'Employee Name' },
      { name: 'new_salary', type: 'number', label: 'New Salary (₹)' },
      { name: 'effective_date', type: 'date', label: 'Effective Date' },
      { name: 'company', type: 'text', label: 'Company Name' },
      { name: 'manager', type: 'text', label: 'Signatory Name' }
    ]),
    background_color: 'bg-gradient-to-br from-blue-500/10 to-blue-500/20 border-blue-500/30 text-blue-700',
    usage_count: 22,
    is_system: true
  },
  {
    title: 'Bonus letter',
    category: 'pay',
    content: 'Dear {{employee_name}},\n\nIn recognition of your performance during the past year, we are pleased to award you a one-time performance bonus of ₹{{bonus_amount}}...',
    fields_schema: JSON.stringify([
      { name: 'employee_name', type: 'text', label: 'Employee Name' },
      { name: 'bonus_amount', type: 'number', label: 'Bonus Amount (₹)' },
      { name: 'company', type: 'text', label: 'Company Name' },
      { name: 'manager', type: 'text', label: 'Signatory Name' }
    ]),
    background_color: 'bg-white border-black/10 text-black',
    usage_count: 6,
    is_system: true
  },
  {
    title: 'NDA',
    category: 'compliance',
    content: 'MUTUAL NON-DISCLOSURE AGREEMENT\n\nThis Agreement is made on {{date}} between Acne Co. and {{employee_name}}...\n\n1. Definition of Confidential Information...',
    fields_schema: JSON.stringify([
      { name: 'employee_name', type: 'text', label: 'Employee Name' },
      { name: 'date', type: 'date', label: 'Agreement Date' },
      { name: 'company', type: 'text', label: 'Company Name' },
      { name: 'manager', type: 'text', label: 'Signatory Name' }
    ]),
    background_color: 'bg-white border-black/10 text-black',
    usage_count: 47,
    is_system: true
  },
  {
    title: 'PF declaration',
    category: 'compliance',
    content: "FORM 11 - PROVIDENT FUND DECLARATION\n\nI, {{employee_name}}, hereby declare that I am electing to contribute to the Employees' Provident Fund...",
    fields_schema: JSON.stringify([
      { name: 'employee_name', type: 'text', label: 'Employee Name' },
      { name: 'company', type: 'text', label: 'Company Name' },
      { name: 'manager', type: 'text', label: 'Signatory Name' }
    ]),
    background_color: 'bg-white border-black/10 text-black',
    usage_count: 47,
    is_system: true
  }
]

async function main() {
  console.log('Seeding initial document templates...')
  
  try {
    for (const t of templates) {
      await sql`
        INSERT INTO "document_templates" (
          "title", "category", "content", "fields_schema", "background_color", "usage_count", "is_system"
        ) VALUES (
          ${t.title}, ${t.category}, ${t.content}, ${t.fields_schema}::jsonb, ${t.background_color}, ${t.usage_count}, ${t.is_system}
        )
        ON CONFLICT ("title") DO UPDATE SET
          "category" = EXCLUDED.category,
          "content" = EXCLUDED.content,
          "fields_schema" = EXCLUDED.fields_schema,
          "background_color" = EXCLUDED.background_color,
          "usage_count" = EXCLUDED.usage_count,
          "is_system" = EXCLUDED.is_system;
      `
      console.log(`- Template "${t.title}" seeded successfully!`)
    }
    console.log('Seeding process completed successfully!')
  } catch (error) {
    console.error('Error during seeding:', error)
  } finally {
    await sql.end()
  }
}

main()
