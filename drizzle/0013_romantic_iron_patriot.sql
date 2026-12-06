CREATE TYPE "public"."follow_target_type" AS ENUM('item', 'category', 'decade');--> statement-breakpoint
ALTER TYPE "public"."notification_type" ADD VALUE 'follow_item_supplement';--> statement-breakpoint
ALTER TYPE "public"."notification_type" ADD VALUE 'follow_category_item';--> statement-breakpoint
ALTER TYPE "public"."notification_type" ADD VALUE 'follow_decade_item';--> statement-breakpoint
CREATE TABLE "follows" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"target_type" "follow_target_type" NOT NULL,
	"target_key" varchar(64) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "follows" ADD CONSTRAINT "follows_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "follows_user_target_idx" ON "follows" USING btree ("user_id","target_type","target_key");--> statement-breakpoint
CREATE INDEX "follows_target_idx" ON "follows" USING btree ("target_type","target_key");