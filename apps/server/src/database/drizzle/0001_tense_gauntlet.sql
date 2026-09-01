ALTER TABLE "candidato_mestrado" DROP CONSTRAINT "candidato_doutorado_numero_inscricao_unique";--> statement-breakpoint
ALTER TABLE "candidato_mestrado" DROP CONSTRAINT "candidato_doutorado_cpf_unique";--> statement-breakpoint
ALTER TABLE "candidato_mestrado" DROP CONSTRAINT "candidato_doutorado_email_unique";--> statement-breakpoint
ALTER TABLE "candidato_mestrado" DROP CONSTRAINT "candidato_doutorado_rg_unique";--> statement-breakpoint
ALTER TABLE "candidato_mestrado" DROP CONSTRAINT "candidato_doutorado_titulo_eleitor_unique";--> statement-breakpoint
ALTER TABLE "candidato_mestrado" DROP CONSTRAINT "candidato_doutorado_passaporte_unique";--> statement-breakpoint
ALTER TABLE "candidato_mestrado" ADD CONSTRAINT "candidato_mestrado_numero_inscricao_unique" UNIQUE("numero_inscricao");--> statement-breakpoint
ALTER TABLE "candidato_mestrado" ADD CONSTRAINT "candidato_mestrado_cpf_unique" UNIQUE("cpf");--> statement-breakpoint
ALTER TABLE "candidato_mestrado" ADD CONSTRAINT "candidato_mestrado_email_unique" UNIQUE("email");--> statement-breakpoint
ALTER TABLE "candidato_mestrado" ADD CONSTRAINT "candidato_mestrado_rg_unique" UNIQUE("rg");--> statement-breakpoint
ALTER TABLE "candidato_mestrado" ADD CONSTRAINT "candidato_mestrado_titulo_eleitor_unique" UNIQUE("titulo_eleitor");--> statement-breakpoint
ALTER TABLE "candidato_mestrado" ADD CONSTRAINT "candidato_mestrado_passaporte_unique" UNIQUE("passaporte");