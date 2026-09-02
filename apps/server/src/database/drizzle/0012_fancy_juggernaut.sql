ALTER TABLE "banca" DROP CONSTRAINT "aluno_curso_unique";--> statement-breakpoint
ALTER TABLE "banca" DROP CONSTRAINT "banca_curso_id_cursos_id_fk";--> statement-breakpoint
ALTER TABLE "banca" DROP COLUMN "curso_id";--> statement-breakpoint
ALTER TABLE "cursos" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
DROP TABLE "cursos" CASCADE;