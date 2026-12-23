ALTER TABLE "candidato_mestrado" DROP COLUMN IF EXISTS "aprovado";
--> statement-breakpoint
ALTER TABLE "candidato_doutorado" DROP COLUMN IF EXISTS "aprovado";
--> statement-breakpoint
ALTER TABLE "nota_mestrado" ADD COLUMN "aprovados_etapa_i" boolean;
--> statement-breakpoint
ALTER TABLE "nota_mestrado" ADD COLUMN "aprovado_etapa_ii" boolean;
--> statement-breakpoint
ALTER TABLE "nota_doutorado" ADD COLUMN "aprovados_etapa_i" boolean;
--> statement-breakpoint
ALTER TABLE "nota_doutorado" ADD COLUMN "aprovado_etapa_ii" boolean;
