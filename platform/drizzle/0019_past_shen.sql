CREATE TABLE "ursa"."shopping_items" (
	"id" text PRIMARY KEY NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	"list" text DEFAULT 'buy' NOT NULL,
	"title" text NOT NULL,
	"section" text DEFAULT '' NOT NULL,
	"category" text,
	"checked" boolean DEFAULT false NOT NULL,
	"checked_at" timestamp with time zone,
	"price" text DEFAULT '' NOT NULL,
	"url" text DEFAULT '' NOT NULL,
	"note" text DEFAULT '' NOT NULL,
	"order" double precision
);
--> statement-breakpoint
CREATE INDEX "shopping_items_list_index" ON "ursa"."shopping_items" USING btree ("list");