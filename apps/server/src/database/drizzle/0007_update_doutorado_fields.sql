ALTER TABLE "nota_doutorado" RENAME COLUMN "area_formacao_graduacao" TO "fator_area_formacao_graduacao";--> statement-breakpoint
ALTER TABLE "nota_doutorado" ADD COLUMN "area_formacao_graduacao" text;--> statement-breakpoint
ALTER TABLE "nota_doutorado" DROP COLUMN IF EXISTS "conceito_capes_mestrado_link";--> statement-breakpoint
ALTER TABLE "nota_doutorado" ADD COLUMN "anteprojeto_link" text;
