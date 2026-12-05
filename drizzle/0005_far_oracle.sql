ALTER TABLE "items" ADD COLUMN "approved_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "birthday" date;--> statement-breakpoint
UPDATE "items" SET "approved_at" = "created_at" WHERE "status" = 'published' AND "approved_at" IS NULL;