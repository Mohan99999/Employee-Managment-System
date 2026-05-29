import { pgTable, serial, text, varchar, boolean, integer, timestamp, uniqueIndex, jsonb, doublePrecision, index, date } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  password: text('password').notNull(),
  role: varchar('role', { length: 50 }).default('employee'),
  isVerified: boolean('is_verified').default(false),
  verificationToken: text('verification_token'),
  employeeId: integer('employee_id').references(() => employees.id, { onDelete: 'set null' }),
  status: varchar('status', { length: 20 }).default('pending_activation'), // 'active', 'inactive', 'pending_activation'
  mustChangePassword: boolean('must_change_password').default(false),
  tempPasswordExpiresAt: timestamp('temp_password_expires_at'),
  passwordSetAt: timestamp('password_set_at'),
  createdBy: integer('created_by'),
});

export const employees = pgTable('employees', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  phone: varchar('phone', { length: 10 }),
  department: varchar('department', { length: 100 }),
  role: varchar('role', { length: 100 }).default('employee'),
  salary: integer('salary'),
  status: varchar('status', { length: 20 }).default('active'), // 'active' or 'resigned'
  joiningDate: date('joining_date'),
  photo: text('photo'), // Stores the URL or file path to the image
  dob: date('dob'), // Date of birth
  gender: varchar('gender', { length: 20 }), // 'Male', 'Female', 'Other'
  address: text('address'),
  createdAt: timestamp('created_at').defaultNow(),
});

// Old attendance table (kept for reference/migration if needed)
export const attendance = pgTable('attendance', {
  id: serial('id').primaryKey(),
  employeeId: integer('employee_id').references(() => employees.id, { onDelete: 'cascade' }).notNull(),
  date: text('date').notNull(),
  status: varchar('status', { length: 2 }).notNull(),
  checkIn: text('check_in'),
  checkOut: text('check_out'),
}, (t) => [
  uniqueIndex('attendance_emp_date_idx').on(t.employeeId, t.date)
]);

// New optimized monthly attendance table
export const monthlyAttendance = pgTable('monthly_attendance', {
  id: serial('id').primaryKey(),
  employeeId: integer('employee_id').references(() => employees.id, { onDelete: 'cascade' }).notNull(),
  monthYear: varchar('month_year', { length: 7 }).notNull(), // e.g., "2026-05"
  data: jsonb('data').notNull().default({}),
}, (t) => [
  uniqueIndex('monthly_attendance_emp_month_idx').on(t.employeeId, t.monthYear)
]);

// New payroll table for monthly records
export const payroll = pgTable('payroll', {
  id: serial('id').primaryKey(),
  employeeId: integer('employee_id').references(() => employees.id, { onDelete: 'cascade' }).notNull(),
  monthYear: varchar('month_year', { length: 7 }).notNull(), // e.g., "2026-05"
  totalWorkingDays: integer('total_working_days').notNull(),
  daysWorked: doublePrecision('days_worked').notNull(),
  baseSalary: integer('base_salary').notNull(),
  grossSalary: integer('gross_salary').notNull(),
  pf: integer('pf').notNull(),
  tds: integer('tds').notNull(),
  netSalary: integer('net_salary').notNull(),
  status: varchar('status', { length: 20 }).notNull().default('draft'), // draft, finalized, paid
  processedAt: timestamp('processed_at').defaultNow(),
}, (t) => [
  uniqueIndex('payroll_emp_month_idx').on(t.employeeId, t.monthYear)
]);

// New document templates table
export const documentTemplates = pgTable('document_templates', {
  id: serial('id').primaryKey(),
  title: varchar('title', { length: 255 }).notNull(),
  category: varchar('category', { length: 50 }).notNull().default('all'), // onboarding, offboarding, pay, compliance
  content: text('content').notNull(), // Template text with {{placeholders}}
  fieldsSchema: jsonb('fields_schema').notNull().default([]), // Form input descriptors
  backgroundColor: varchar('background_color', { length: 100 }).notNull().default('bg-slate-100'), // Premium CSS gradient class
  usageCount: integer('usage_count').notNull().default(0), // "USED 14x" counter
  isSystem: boolean('is_system').notNull().default(false), // Protected default template flag
  createdBy: integer('created_by').references(() => users.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (t) => [
  uniqueIndex('doc_template_title_idx').on(t.title),
  index('doc_template_category_idx').on(t.category),
]);

// New generated documents & drafts table
export const generatedDocuments = pgTable('generated_documents', {
  id: serial('id').primaryKey(),
  templateId: integer('template_id').references(() => documentTemplates.id, { onDelete: 'set null' }),
  employeeId: integer('employee_id').references(() => employees.id, { onDelete: 'cascade' }),
  title: varchar('title', { length: 255 }).notNull(), // e.g. "Offer letter - John Doe"
  filledData: jsonb('filled_data').notNull().default({}), // actual key-value form inputs
  status: varchar('status', { length: 20 }).notNull().default('draft'), // draft, finalized, signed
  pdfUrl: text('pdf_url'), // Link to S3/Cloud Storage generated file
  createdById: integer('created_by').references(() => users.id, { onDelete: 'set null' }).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (t) => [
  // Fast JOIN lookups
  index('gen_doc_emp_idx').on(t.employeeId),
  index('gen_doc_template_idx').on(t.templateId),
  // Fast Tab Switching and Sorting
  index('gen_doc_status_date_idx').on(t.status, t.createdAt),
]);

