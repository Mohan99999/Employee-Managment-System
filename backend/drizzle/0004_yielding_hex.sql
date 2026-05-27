CREATE TABLE "monthly_records" (
	"id" serial PRIMARY KEY NOT NULL,
	"employee_id" integer NOT NULL,
	"month" text NOT NULL,
	"year" text NOT NULL,
	"leaves_taken" real DEFAULT 0,
	"days_worked" real DEFAULT 0,
	"gross_pay" integer DEFAULT 0,
	"net_pay" integer DEFAULT 0,
	"pf" integer DEFAULT 0,
	"tds" integer DEFAULT 0,
	"status" varchar(20) DEFAULT 'draft'
);
--> statement-breakpoint
ALTER TABLE "attendance" ADD COLUMN "check_in" text;--> statement-breakpoint
ALTER TABLE "attendance" ADD COLUMN "check_out" text;--> statement-breakpoint
ALTER TABLE "monthly_records" ADD CONSTRAINT "monthly_records_employee_id_employees_id_fk" FOREIGN KEY ("employee_id") REFERENCES "public"."employees"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "monthly_records_emp_month_year_idx" ON "monthly_records" USING btree ("employee_id","month","year");