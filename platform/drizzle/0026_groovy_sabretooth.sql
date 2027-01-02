ALTER TABLE "ursa"."projects" ADD COLUMN "plate" smallint;--> statement-breakpoint
ALTER TABLE "ursa"."projects" ADD COLUMN "link" text DEFAULT '' NOT NULL;