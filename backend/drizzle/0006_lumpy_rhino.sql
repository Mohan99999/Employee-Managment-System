ALTER TABLE "employees" ALTER COLUMN "joining_date" SET DATA TYPE date USING joining_date::date;--> statement-breakpoint
ALTER TABLE "employees" ADD COLUMN "photo" text;--> statement-breakpoint
ALTER TABLE "employees" ADD COLUMN "dob" date;--> statement-breakpoint
ALTER TABLE "employees" ADD COLUMN "address" text;