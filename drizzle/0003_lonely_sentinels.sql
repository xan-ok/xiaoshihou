CREATE TABLE "supplement_images" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"supplement_id" uuid NOT NULL,
	"key" text NOT NULL,
	"width" integer,
	"height" integer,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "items" DROP CONSTRAINT "items_year_bounds_check";--> statement-breakpoint
ALTER TABLE "supplements" ADD COLUMN "reviewed_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "bio" text;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "avatar_key" text;--> statement-breakpoint
ALTER TABLE "supplement_images" ADD CONSTRAINT "supplement_images_supplement_id_supplements_id_fk" FOREIGN KEY ("supplement_id") REFERENCES "public"."supplements"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "supplement_images_supplement_sort_idx" ON "supplement_images" USING btree ("supplement_id","sort_order");--> statement-breakpoint
ALTER TABLE "items" ADD CONSTRAINT "items_year_bounds_check" CHECK ("items"."year_start" >= 1900 and "items"."year_end" <= 2100);