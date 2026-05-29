CREATE TABLE "document_templates" (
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
--> statement-breakpoint
CREATE TABLE "generated_documents" (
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
--> statement-breakpoint
CREATE TABLE "monthly_attendance" (
	"id" serial PRIMARY KEY NOT NULL,
	"employee_id" integer NOT NULL,
	"month_year" varchar(7) NOT NULL,
	"data" jsonb DEFAULT '{}'::jsonb NOT NULL
);
--> statement-breakpoint
CREATE TABLE "payroll" (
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
--> statement-breakpoint
ALTER TABLE "monthly_records" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
DROP TABLE "monthly_records" CASCADE;--> statement-breakpoint
ALTER TABLE "employees" DROP CONSTRAINT "employees_id_unique";--> statement-breakpoint
ALTER TABLE "attendance" DROP CONSTRAINT "attendance_employee_id_employees_id_fk";
--> statement-breakpoint
ALTER TABLE "employees" ALTER COLUMN "phone" SET DATA TYPE varchar(10);--> statement-breakpoint
ALTER TABLE "employees" ALTER COLUMN "joining_date" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "employee_id" integer;--> statement-breakpoint
ALTER TABLE "document_templates" ADD CONSTRAINT "document_templates_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "generated_documents" ADD CONSTRAINT "generated_documents_template_id_document_templates_id_fk" FOREIGN KEY ("template_id") REFERENCES "public"."document_templates"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "generated_documents" ADD CONSTRAINT "generated_documents_employee_id_employees_id_fk" FOREIGN KEY ("employee_id") REFERENCES "public"."employees"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "generated_documents" ADD CONSTRAINT "generated_documents_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "monthly_attendance" ADD CONSTRAINT "monthly_attendance_employee_id_employees_id_fk" FOREIGN KEY ("employee_id") REFERENCES "public"."employees"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payroll" ADD CONSTRAINT "payroll_employee_id_employees_id_fk" FOREIGN KEY ("employee_id") REFERENCES "public"."employees"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "doc_template_title_idx" ON "document_templates" USING btree ("title");--> statement-breakpoint
CREATE INDEX "doc_template_category_idx" ON "document_templates" USING btree ("category");--> statement-breakpoint
CREATE INDEX "gen_doc_emp_idx" ON "generated_documents" USING btree ("employee_id");--> statement-breakpoint
CREATE INDEX "gen_doc_template_idx" ON "generated_documents" USING btree ("template_id");--> statement-breakpoint
CREATE INDEX "gen_doc_status_date_idx" ON "generated_documents" USING btree ("status","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "monthly_attendance_emp_month_idx" ON "monthly_attendance" USING btree ("employee_id","month_year");--> statement-breakpoint
CREATE UNIQUE INDEX "payroll_emp_month_idx" ON "payroll" USING btree ("employee_id","month_year");--> statement-breakpoint
ALTER TABLE "attendance" ADD CONSTRAINT "attendance_employee_id_employees_id_fk" FOREIGN KEY ("employee_id") REFERENCES "public"."employees"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_employee_id_employees_id_fk" FOREIGN KEY ("employee_id") REFERENCES "public"."employees"("id") ON DELETE set null ON UPDATE no action;