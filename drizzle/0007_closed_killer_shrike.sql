ALTER TABLE "items" ADD COLUMN "cover_is_ai_generated" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "terms_version" varchar(20);--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "privacy_version" varchar(20);--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "consent_at" timestamp with time zone;--> statement-breakpoint
UPDATE "items"
SET "cover_is_ai_generated" = true
WHERE "cover_image_url" IS NOT NULL
  AND (
    "cover_image_url" LIKE 'items/legacy-%'
    OR "created_by" IN (
      SELECT "id" FROM "users" WHERE "username" = 'demo_curator'
    )
  );