ALTER TABLE "infrastructure_projects" ALTER COLUMN "budget_allocated" SET DATA TYPE numeric(20, 2);--> statement-breakpoint
ALTER TABLE "infrastructure_projects" ALTER COLUMN "budget_spent" SET DATA TYPE numeric(20, 2);--> statement-breakpoint
ALTER TABLE "procurement_contracts" ALTER COLUMN "amount" SET DATA TYPE numeric(20, 2);