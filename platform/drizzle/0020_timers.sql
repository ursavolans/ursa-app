CREATE TABLE "ursa"."timers" (
	"id" text PRIMARY KEY NOT NULL,
	"kind" text NOT NULL,
	"item_id" text NOT NULL,
	"title" text DEFAULT '' NOT NULL,
	"color" text DEFAULT '' NOT NULL,
	"day" date NOT NULL,
	"left_min" double precision,
	"started_at" bigint NOT NULL,
	"running_since" bigint,
	"acc_ms" bigint DEFAULT 0 NOT NULL,
	"segs" jsonb,
	"touched_at" bigint NOT NULL,
	"last_active_at" bigint NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "timers_touched_at_index" ON "ursa"."timers" USING btree ("touched_at");