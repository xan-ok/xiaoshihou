ALTER TABLE "users" ADD COLUMN "email" varchar(254);--> statement-breakpoint
CREATE UNIQUE INDEX "users_email_lower_idx" ON "users" USING btree (lower("email"));