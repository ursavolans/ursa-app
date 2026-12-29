CREATE TABLE "ursa"."subscriptions" (
	"id" text PRIMARY KEY NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	"name" text NOT NULL,
	"amount" double precision NOT NULL,
	"currency" text DEFAULT 'EUR' NOT NULL,
	"cycle" text DEFAULT 'monthly' NOT NULL,
	"next_renewal" date NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"remind_days" integer DEFAULT 3 NOT NULL,
	"payment_method" text DEFAULT '' NOT NULL,
	"url" text DEFAULT '' NOT NULL,
	"note" text DEFAULT '' NOT NULL
);
--> statement-breakpoint
CREATE INDEX "subscriptions_next_renewal_index" ON "ursa"."subscriptions" USING btree ("next_renewal");