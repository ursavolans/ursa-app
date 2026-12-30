CREATE TABLE "ursa"."goals" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text DEFAULT 'owner' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	"title" text NOT NULL,
	"why" text DEFAULT '' NOT NULL,
	"years" integer[] NOT NULL,
	"status" text DEFAULT 'open' NOT NULL,
	"closed_at" timestamp with time zone,
	"project_ids" text[] DEFAULT '{}' NOT NULL,
	"sphere_ids" text[] DEFAULT '{}' NOT NULL,
	"order" double precision
);
--> statement-breakpoint
CREATE INDEX "goals_user_id_index" ON "ursa"."goals" USING btree ("user_id");