CREATE TABLE "sync_runs" (
	"id" serial PRIMARY KEY NOT NULL,
	"job" varchar(64) NOT NULL,
	"status" varchar(16) DEFAULT 'running' NOT NULL,
	"started_at" timestamp DEFAULT now() NOT NULL,
	"completed_at" timestamp,
	"duration_ms" integer,
	"rows_synced" integer,
	"error" text
);
