CREATE TABLE "ursa"."email_codes" (
	"id" text PRIMARY KEY NOT NULL,
	"purpose" text NOT NULL,
	"invite_id" text,
	"user_id" text,
	"email" text NOT NULL,
	"code_hash" text NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"consumed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "ursa"."invites" (
	"id" text PRIMARY KEY NOT NULL,
	"token_hash" text NOT NULL,
	"label" text DEFAULT '' NOT NULL,
	"created_by" text DEFAULT 'owner' NOT NULL,
	"accepted_user_id" text,
	"accepted_at" timestamp with time zone,
	"revoked_at" timestamp with time zone,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "invites_tokenHash_unique" UNIQUE("token_hash")
);
--> statement-breakpoint
CREATE TABLE "ursa"."users" (
	"id" text PRIMARY KEY NOT NULL,
	"role" text DEFAULT 'friend' NOT NULL,
	"email" text,
	"name" text DEFAULT '' NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
INSERT INTO "ursa"."users" ("id", "role", "name", "status") VALUES ('owner', 'owner', 'Owner', 'active') ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
ALTER TABLE "ursa"."day_logs" ADD COLUMN "user_id" text DEFAULT 'owner' NOT NULL;--> statement-breakpoint
ALTER TABLE "ursa"."diary" ADD COLUMN "user_id" text DEFAULT 'owner' NOT NULL;--> statement-breakpoint
ALTER TABLE "ursa"."habit_marks" ADD COLUMN "user_id" text DEFAULT 'owner' NOT NULL;--> statement-breakpoint
ALTER TABLE "ursa"."habits" ADD COLUMN "user_id" text DEFAULT 'owner' NOT NULL;--> statement-breakpoint
ALTER TABLE "ursa"."ideas" ADD COLUMN "user_id" text DEFAULT 'owner' NOT NULL;--> statement-breakpoint
ALTER TABLE "ursa"."leftovers" ADD COLUMN "user_id" text DEFAULT 'owner' NOT NULL;--> statement-breakpoint
ALTER TABLE "ursa"."milestones" ADD COLUMN "user_id" text DEFAULT 'owner' NOT NULL;--> statement-breakpoint
ALTER TABLE "ursa"."outbox" ADD COLUMN "user_id" text DEFAULT 'owner' NOT NULL;--> statement-breakpoint
ALTER TABLE "ursa"."photos" ADD COLUMN "user_id" text DEFAULT 'owner' NOT NULL;--> statement-breakpoint
ALTER TABLE "ursa"."project_notes" ADD COLUMN "user_id" text DEFAULT 'owner' NOT NULL;--> statement-breakpoint
ALTER TABLE "ursa"."projects" ADD COLUMN "user_id" text DEFAULT 'owner' NOT NULL;--> statement-breakpoint
ALTER TABLE "ursa"."sessions" ADD COLUMN "user_id" text DEFAULT 'owner' NOT NULL;--> statement-breakpoint
ALTER TABLE "ursa"."settings" ADD COLUMN "user_id" text DEFAULT 'owner' NOT NULL;--> statement-breakpoint
ALTER TABLE "ursa"."shopping_items" ADD COLUMN "user_id" text DEFAULT 'owner' NOT NULL;--> statement-breakpoint
ALTER TABLE "ursa"."sphere_period_notes" ADD COLUMN "user_id" text DEFAULT 'owner' NOT NULL;--> statement-breakpoint
ALTER TABLE "ursa"."sphere_ratings" ADD COLUMN "user_id" text DEFAULT 'owner' NOT NULL;--> statement-breakpoint
ALTER TABLE "ursa"."spheres" ADD COLUMN "user_id" text DEFAULT 'owner' NOT NULL;--> statement-breakpoint
ALTER TABLE "ursa"."subscriptions" ADD COLUMN "user_id" text DEFAULT 'owner' NOT NULL;--> statement-breakpoint
ALTER TABLE "ursa"."tasks" ADD COLUMN "user_id" text DEFAULT 'owner' NOT NULL;--> statement-breakpoint
ALTER TABLE "ursa"."time_entries" ADD COLUMN "user_id" text DEFAULT 'owner' NOT NULL;--> statement-breakpoint
ALTER TABLE "ursa"."leftovers" DROP CONSTRAINT "leftovers_collection_id_pk";--> statement-breakpoint
ALTER TABLE "ursa"."diary" DROP CONSTRAINT "diary_pkey";--> statement-breakpoint
ALTER TABLE "ursa"."settings" DROP CONSTRAINT "settings_pkey";--> statement-breakpoint
ALTER TABLE "ursa"."diary" ADD CONSTRAINT "diary_user_id_id_pk" PRIMARY KEY("user_id","id");--> statement-breakpoint
ALTER TABLE "ursa"."leftovers" ADD CONSTRAINT "leftovers_user_id_collection_id_pk" PRIMARY KEY("user_id","collection","id");--> statement-breakpoint
ALTER TABLE "ursa"."settings" ADD CONSTRAINT "settings_user_id_id_pk" PRIMARY KEY("user_id","id");--> statement-breakpoint
ALTER TABLE "ursa"."email_codes" ADD CONSTRAINT "email_codes_invite_id_invites_id_fk" FOREIGN KEY ("invite_id") REFERENCES "ursa"."invites"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ursa"."email_codes" ADD CONSTRAINT "email_codes_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "ursa"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ursa"."invites" ADD CONSTRAINT "invites_accepted_user_id_users_id_fk" FOREIGN KEY ("accepted_user_id") REFERENCES "ursa"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "email_codes_email_purpose_index" ON "ursa"."email_codes" USING btree ("email","purpose");--> statement-breakpoint
CREATE INDEX "email_codes_expires_at_index" ON "ursa"."email_codes" USING btree ("expires_at");--> statement-breakpoint
CREATE INDEX "invites_created_at_index" ON "ursa"."invites" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "day_logs_user_id_day_index" ON "ursa"."day_logs" USING btree ("user_id","day");--> statement-breakpoint
CREATE INDEX "habit_marks_user_id_day_index" ON "ursa"."habit_marks" USING btree ("user_id","day");--> statement-breakpoint
CREATE INDEX "habits_user_id_index" ON "ursa"."habits" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "ideas_user_id_index" ON "ursa"."ideas" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "milestones_user_id_index" ON "ursa"."milestones" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "outbox_user_id_index" ON "ursa"."outbox" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "photos_user_id_index" ON "ursa"."photos" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "project_notes_user_id_index" ON "ursa"."project_notes" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "projects_user_id_index" ON "ursa"."projects" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "sessions_user_id_index" ON "ursa"."sessions" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "shopping_items_user_id_list_index" ON "ursa"."shopping_items" USING btree ("user_id","list");--> statement-breakpoint
CREATE INDEX "sphere_period_notes_user_id_index" ON "ursa"."sphere_period_notes" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "sphere_ratings_user_id_day_index" ON "ursa"."sphere_ratings" USING btree ("user_id","day");--> statement-breakpoint
CREATE INDEX "spheres_user_id_index" ON "ursa"."spheres" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "subscriptions_user_id_next_renewal_index" ON "ursa"."subscriptions" USING btree ("user_id","next_renewal");--> statement-breakpoint
CREATE INDEX "tasks_user_id_index" ON "ursa"."tasks" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "time_entries_user_id_day_index" ON "ursa"."time_entries" USING btree ("user_id","day");
