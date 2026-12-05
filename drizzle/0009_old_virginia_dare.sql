CREATE TYPE "public"."item_region" AS ENUM('mainland', 'hong_kong', 'taiwan', 'usa', 'japan', 'uk', 'korea', 'southeast_asia', 'other');--> statement-breakpoint
ALTER TABLE "items" ADD COLUMN "region" "item_region" DEFAULT 'mainland' NOT NULL;--> statement-breakpoint
CREATE INDEX "items_status_region_year_idx" ON "items" USING btree ("status","region","year_start");