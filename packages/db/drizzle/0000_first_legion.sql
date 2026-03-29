CREATE TABLE "parliamentary_groups" (
	"id" varchar(50) PRIMARY KEY NOT NULL,
	"slug" varchar(100) NOT NULL,
	"name" varchar(200) NOT NULL,
	"short_name" varchar(20),
	"color" varchar(7),
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "parliamentary_groups_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "deputies" (
	"id" varchar(50) PRIMARY KEY NOT NULL,
	"slug" varchar(100) NOT NULL,
	"first_name" varchar(100) NOT NULL,
	"last_name" varchar(100) NOT NULL,
	"group_id" varchar(50),
	"constituency_code" varchar(20),
	"constituency_label" varchar(200),
	"department" varchar(100),
	"region" varchar(100),
	"photo_url" varchar(500),
	"birth_date" date,
	"is_active" boolean DEFAULT true NOT NULL,
	"legislature" varchar(10),
	"raw_data" jsonb,
	"synced_at" timestamp DEFAULT now() NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "deputies_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "deputy_votes" (
	"id" serial PRIMARY KEY NOT NULL,
	"scrutin_id" varchar(50) NOT NULL,
	"deputy_id" varchar(50) NOT NULL,
	"position" varchar(20) NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "deputy_votes_unique" UNIQUE("scrutin_id","deputy_id")
);
--> statement-breakpoint
CREATE TABLE "scrutins" (
	"id" varchar(50) PRIMARY KEY NOT NULL,
	"date" date NOT NULL,
	"title" varchar(1000) NOT NULL,
	"description" varchar(2000),
	"law_id" varchar(50),
	"legislature" varchar(10),
	"result" varchar(20) NOT NULL,
	"for_count" integer DEFAULT 0 NOT NULL,
	"against_count" integer DEFAULT 0 NOT NULL,
	"abstention_count" integer DEFAULT 0 NOT NULL,
	"missing_count" integer DEFAULT 0 NOT NULL,
	"raw_data" jsonb,
	"synced_at" timestamp DEFAULT now() NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "law_stages" (
	"id" serial PRIMARY KEY NOT NULL,
	"law_id" varchar(50) NOT NULL,
	"stage" varchar(50) NOT NULL,
	"chamber" varchar(10),
	"date" timestamp,
	"duration_days" integer,
	"notes" text,
	"raw_data" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "laws" (
	"id" varchar(50) PRIMARY KEY NOT NULL,
	"slug" varchar(300) NOT NULL,
	"title" text NOT NULL,
	"short_title" varchar(500),
	"status" varchar(30) NOT NULL,
	"themes" jsonb,
	"origin_chamber" varchar(10),
	"depositor_id" varchar(50),
	"depositor_type" varchar(20),
	"legislature" varchar(10),
	"deposited_at" timestamp,
	"promulgated_at" timestamp,
	"jo_reference" varchar(200),
	"jo_url" varchar(500),
	"raw_data" jsonb,
	"synced_at" timestamp DEFAULT now() NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "laws_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "hatvp_declarations" (
	"id" varchar(100) PRIMARY KEY NOT NULL,
	"first_name" varchar(100) NOT NULL,
	"last_name" varchar(100) NOT NULL,
	"position" varchar(300),
	"mandate_start" date,
	"mandate_end" date,
	"patrimoine_estimate" bigint,
	"interests" jsonb,
	"deputy_id" varchar(50),
	"declaration_type" varchar(50),
	"declared_at" timestamp,
	"raw_data" jsonb,
	"synced_at" timestamp DEFAULT now() NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "budget_lines" (
	"id" serial PRIMARY KEY NOT NULL,
	"year" integer NOT NULL,
	"ministry" varchar(300) NOT NULL,
	"ministry_code" varchar(20),
	"mission" varchar(300),
	"mission_code" varchar(20),
	"program" varchar(300),
	"program_code" varchar(20),
	"action" varchar(300),
	"action_code" varchar(20),
	"allocated_ae" bigint,
	"allocated_cp" bigint,
	"executed_ae" bigint,
	"executed_cp" bigint,
	"raw_data" jsonb,
	"synced_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "infrastructure_projects" (
	"id" varchar(100) PRIMARY KEY NOT NULL,
	"name" varchar(500) NOT NULL,
	"type" varchar(50) NOT NULL,
	"status" varchar(30) NOT NULL,
	"description" varchar(2000),
	"region" varchar(100),
	"department" varchar(100),
	"commune" varchar(200),
	"lat" numeric(10, 7),
	"lng" numeric(10, 7),
	"budget_allocated" bigint,
	"budget_spent" bigint,
	"start_date" date,
	"end_date" date,
	"financers" jsonb,
	"source_id" varchar(100),
	"source_name" varchar(100),
	"raw_data" jsonb,
	"synced_at" timestamp DEFAULT now() NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "procurement_contracts" (
	"id" varchar(100) PRIMARY KEY NOT NULL,
	"buyer_name" varchar(400) NOT NULL,
	"buyer_siret" varchar(14),
	"buyer_type" varchar(100),
	"supplier_name" varchar(400),
	"supplier_siret" varchar(14),
	"amount" bigint,
	"type" varchar(50),
	"procedure" varchar(100),
	"award_date" date,
	"duration" varchar(50),
	"region" varchar(100),
	"department" varchar(100),
	"cpv" varchar(20),
	"cpv_label" varchar(300),
	"raw_data" jsonb,
	"synced_at" timestamp DEFAULT now() NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "deputies" ADD CONSTRAINT "deputies_group_id_parliamentary_groups_id_fk" FOREIGN KEY ("group_id") REFERENCES "public"."parliamentary_groups"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "deputy_votes" ADD CONSTRAINT "deputy_votes_scrutin_id_scrutins_id_fk" FOREIGN KEY ("scrutin_id") REFERENCES "public"."scrutins"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "deputy_votes" ADD CONSTRAINT "deputy_votes_deputy_id_deputies_id_fk" FOREIGN KEY ("deputy_id") REFERENCES "public"."deputies"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "scrutins" ADD CONSTRAINT "scrutins_law_id_laws_id_fk" FOREIGN KEY ("law_id") REFERENCES "public"."laws"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "law_stages" ADD CONSTRAINT "law_stages_law_id_laws_id_fk" FOREIGN KEY ("law_id") REFERENCES "public"."laws"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "hatvp_declarations" ADD CONSTRAINT "hatvp_declarations_deputy_id_deputies_id_fk" FOREIGN KEY ("deputy_id") REFERENCES "public"."deputies"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "deputy_votes_scrutin_idx" ON "deputy_votes" USING btree ("scrutin_id");--> statement-breakpoint
CREATE INDEX "deputy_votes_deputy_idx" ON "deputy_votes" USING btree ("deputy_id");--> statement-breakpoint
CREATE INDEX "laws_status_idx" ON "laws" USING btree ("status");--> statement-breakpoint
CREATE INDEX "laws_themes_idx" ON "laws" USING btree ("themes");--> statement-breakpoint
CREATE INDEX "budget_lines_year_idx" ON "budget_lines" USING btree ("year");--> statement-breakpoint
CREATE INDEX "budget_lines_ministry_idx" ON "budget_lines" USING btree ("ministry");--> statement-breakpoint
CREATE INDEX "infra_type_idx" ON "infrastructure_projects" USING btree ("type");--> statement-breakpoint
CREATE INDEX "infra_status_idx" ON "infrastructure_projects" USING btree ("status");--> statement-breakpoint
CREATE INDEX "infra_region_idx" ON "infrastructure_projects" USING btree ("region");--> statement-breakpoint
CREATE INDEX "procurement_buyer_siret_idx" ON "procurement_contracts" USING btree ("buyer_siret");--> statement-breakpoint
CREATE INDEX "procurement_supplier_siret_idx" ON "procurement_contracts" USING btree ("supplier_siret");--> statement-breakpoint
CREATE INDEX "procurement_award_date_idx" ON "procurement_contracts" USING btree ("award_date");--> statement-breakpoint
CREATE INDEX "procurement_region_idx" ON "procurement_contracts" USING btree ("region");