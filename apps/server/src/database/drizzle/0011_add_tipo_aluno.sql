CREATE TYPE "public"."tipo_aluno" AS ENUM('regular', 'especial');--> statement-breakpoint
ALTER TABLE "candidato_mestrado" ADD COLUMN "tipo_aluno" "tipo_aluno" DEFAULT 'regular' NOT NULL;--> statement-breakpoint
ALTER TABLE "candidato_doutorado" ADD COLUMN "tipo_aluno" "tipo_aluno" DEFAULT 'regular' NOT NULL;
