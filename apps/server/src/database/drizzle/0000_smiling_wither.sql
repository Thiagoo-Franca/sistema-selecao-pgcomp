CREATE TYPE "public"."area_preferencia" AS ENUM('CVIS - Computação Visual', 'CD - Ciência de Dados', 'ICOT - Inteligência Computacional e Otimização', 'SIBW - Sistemas de Informação, Banco de Dados Web', 'IEDU - Informática & Educação', 'ES - Engenharia de Software', 'RCSD - Redes de Computadores e Sistemas Distribuídos', 'SCTR - Sistemas Ciberfísicos e de Tempo Real', 'SSEG - Segurança de Sistemas e Redes');--> statement-breakpoint
CREATE TYPE "public"."estado_civil" AS ENUM('Solteiro', 'Casado', 'Divorciado');--> statement-breakpoint
CREATE TYPE "public"."modalidade" AS ENUM('remoto', 'local');--> statement-breakpoint
CREATE TYPE "public"."sexo" AS ENUM('Masculino', 'Feminino', 'Outro');--> statement-breakpoint
CREATE TYPE "public"."tipo_curso" AS ENUM('Doutorado', 'Mestrado');--> statement-breakpoint
CREATE TYPE "public"."user_role" AS ENUM('STUDENT', 'TEACHER', 'ADMIN');--> statement-breakpoint
CREATE TYPE "public"."usuario_banca_role" AS ENUM('orientador', 'coorientador', 'aluno', 'avaliador');--> statement-breakpoint
CREATE TABLE "banca" (
	"id" serial PRIMARY KEY NOT NULL,
	"orientador_id" integer NOT NULL,
	"curso_id" integer NOT NULL,
	"autor" text NOT NULL,
	"aluno_id" integer NOT NULL,
	"matricula" text,
	"turma" text NOT NULL,
	"periodo_academico" text NOT NULL,
	"titulo_trabalho" text NOT NULL,
	"resumo" text NOT NULL,
	"abstract" text NOT NULL,
	"palavras_chave" text NOT NULL,
	"data_realizacao" timestamp NOT NULL,
	"nota_final" text,
	"local" text,
	"modalidade" "modalidade" NOT NULL,
	"visible" boolean DEFAULT true NOT NULL,
	CONSTRAINT "aluno_curso_unique" UNIQUE("aluno_id","curso_id")
);
--> statement-breakpoint
CREATE TABLE "candidato_doutorado" (
	"id" serial PRIMARY KEY NOT NULL,
	"numero_inscricao" text NOT NULL,
	"status" text NOT NULL,
	"data_inscricao" timestamp NOT NULL,
	"avaliado" boolean DEFAULT false NOT NULL,
	"cpf" text NOT NULL,
	"sexo" "sexo" NOT NULL,
	"nome" text NOT NULL,
	"estado_civil" "estado_civil" NOT NULL,
	"email" text NOT NULL,
	"data_nascimento" timestamp NOT NULL,
	"raca" text NOT NULL,
	"nome_mae" text NOT NULL,
	"nome_pai" text,
	"tipo_escola_ensino_medio" text NOT NULL,
	"pais" text NOT NULL,
	"estado" text NOT NULL,
	"municipio" text NOT NULL,
	"rg" text NOT NULL,
	"orgao_expedidor" text NOT NULL,
	"estado_expedicao" text NOT NULL,
	"data_expedicao" timestamp NOT NULL,
	"titulo_eleitor" text NOT NULL,
	"secao_eleitoral" text NOT NULL,
	"zona_eleitoral" text,
	"passaporte" text,
	"cep" text NOT NULL,
	"logradouro" text NOT NULL,
	"bairro" text NOT NULL,
	"complemento" text,
	"estado_endereco" text NOT NULL,
	"municipio_endereco" text NOT NULL,
	"telefone_fixo" text,
	"telefone_celular" text NOT NULL,
	"linha_pesquisa" text NOT NULL,
	"comprovante_pag_taxa_inscricao" text NOT NULL,
	"copia_cpf" text NOT NULL,
	"copia_passaporte_ou_rne" text,
	"copia_documento_identificacao" text,
	"solicitou_isencao_taxa_inscricao" boolean DEFAULT false NOT NULL,
	"comprovacao_pesquisas" text NOT NULL,
	"possui_necessidades_especiais" boolean DEFAULT false NOT NULL,
	"vagas_negros_pardos" boolean DEFAULT false NOT NULL,
	"vagas_supranumerarias" boolean DEFAULT false NOT NULL,
	"tipo_curso" "tipo_curso" DEFAULT 'Doutorado' NOT NULL,
	"numero" text NOT NULL,
	"historico_graduacao" text NOT NULL,
	"copia_diploma_mestrado" text NOT NULL,
	"historico_mestrado" text NOT NULL,
	"nome_universidade_mestrado" text NOT NULL,
	"nome_curso_mestrado" text NOT NULL,
	"anteprojeto_tese" text NOT NULL,
	"conceito_capes_mestrado" text,
	"primeira_opcao_orientador" text NOT NULL,
	"segunda_opcao_orientador" text NOT NULL,
	"terceira_opcao_orientador" text NOT NULL,
	CONSTRAINT "candidato_doutorado_numero_inscricao_unique" UNIQUE("numero_inscricao"),
	CONSTRAINT "candidato_doutorado_cpf_unique" UNIQUE("cpf"),
	CONSTRAINT "candidato_doutorado_email_unique" UNIQUE("email"),
	CONSTRAINT "candidato_doutorado_rg_unique" UNIQUE("rg"),
	CONSTRAINT "candidato_doutorado_titulo_eleitor_unique" UNIQUE("titulo_eleitor"),
	CONSTRAINT "candidato_doutorado_passaporte_unique" UNIQUE("passaporte")
);
--> statement-breakpoint
CREATE TABLE "candidato_mestrado" (
	"id" serial PRIMARY KEY NOT NULL,
	"numero_inscricao" text NOT NULL,
	"status" text NOT NULL,
	"data_inscricao" timestamp NOT NULL,
	"avaliado" boolean DEFAULT false NOT NULL,
	"cpf" text NOT NULL,
	"sexo" "sexo" NOT NULL,
	"nome" text NOT NULL,
	"estado_civil" "estado_civil" NOT NULL,
	"email" text NOT NULL,
	"data_nascimento" timestamp NOT NULL,
	"raca" text NOT NULL,
	"nome_mae" text NOT NULL,
	"nome_pai" text,
	"tipo_escola_ensino_medio" text NOT NULL,
	"pais" text NOT NULL,
	"estado" text NOT NULL,
	"municipio" text NOT NULL,
	"rg" text NOT NULL,
	"orgao_expedidor" text NOT NULL,
	"estado_expedicao" text NOT NULL,
	"data_expedicao" timestamp NOT NULL,
	"titulo_eleitor" text NOT NULL,
	"secao_eleitoral" text NOT NULL,
	"zona_eleitoral" text,
	"passaporte" text,
	"cep" text NOT NULL,
	"logradouro" text NOT NULL,
	"bairro" text NOT NULL,
	"complemento" text,
	"estado_endereco" text NOT NULL,
	"municipio_endereco" text NOT NULL,
	"telefone_fixo" text,
	"telefone_celular" text NOT NULL,
	"linha_pesquisa" text NOT NULL,
	"comprovante_pag_taxa_inscricao" text NOT NULL,
	"copia_cpf" text NOT NULL,
	"copia_passaporte_ou_rne" text,
	"copia_documento_identificacao" text,
	"solicitou_isencao_taxa_inscricao" boolean DEFAULT false NOT NULL,
	"comprovacao_pesquisas" text NOT NULL,
	"possui_necessidades_especiais" boolean DEFAULT false NOT NULL,
	"vagas_negros_pardos" boolean DEFAULT false NOT NULL,
	"vagas_supranumerarias" boolean DEFAULT false NOT NULL,
	"tipo_curso" "tipo_curso" DEFAULT 'Mestrado' NOT NULL,
	"copia_diploma_graduacao" text NOT NULL,
	"historico_graduacao" text NOT NULL,
	"nome_universidade_graduacao" text NOT NULL,
	"nome_curso_graduacao" text NOT NULL,
	"cidade_onde_realizou_graduacao" text NOT NULL,
	"enade_do_curso_graduacao" text NOT NULL,
	"valor_do_enade_do_curso_graduacao" text NOT NULL,
	"nota_poscomp" text,
	"primeira_area_preferencia" "area_preferencia" NOT NULL,
	"segunda_area_preferencia" "area_preferencia",
	"carta_motivacao" text NOT NULL,
	CONSTRAINT "candidato_doutorado_numero_inscricao_unique" UNIQUE("numero_inscricao"),
	CONSTRAINT "candidato_doutorado_cpf_unique" UNIQUE("cpf"),
	CONSTRAINT "candidato_doutorado_email_unique" UNIQUE("email"),
	CONSTRAINT "candidato_doutorado_rg_unique" UNIQUE("rg"),
	CONSTRAINT "candidato_doutorado_titulo_eleitor_unique" UNIQUE("titulo_eleitor"),
	CONSTRAINT "candidato_doutorado_passaporte_unique" UNIQUE("passaporte")
);
--> statement-breakpoint
CREATE TABLE "cursos" (
	"id" serial PRIMARY KEY NOT NULL,
	"nome" text NOT NULL,
	"sigla" text NOT NULL,
	CONSTRAINT "cursos_sigla_unique" UNIQUE("sigla")
);
--> statement-breakpoint
CREATE TABLE "usuario" (
	"id" serial PRIMARY KEY NOT NULL,
	"password_has" text NOT NULL,
	"email" text NOT NULL,
	"nome" text NOT NULL,
	"school" text NOT NULL,
	"matricula" text NOT NULL,
	"academic_title" text NOT NULL,
	"created_at" timestamp NOT NULL,
	"updated_at" timestamp NOT NULL,
	"role" "user_role" NOT NULL,
	CONSTRAINT "usuario_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "banca_documento" (
	"id" serial PRIMARY KEY NOT NULL,
	"id_banca" integer NOT NULL,
	"id_documento" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "documento" (
	"id" serial PRIMARY KEY NOT NULL,
	"path" text,
	"descricao" text NOT NULL,
	"status" text NOT NULL,
	"data_submissao" timestamp NOT NULL
);
--> statement-breakpoint
CREATE TABLE "feature_request_vote" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"feature_request_id" integer NOT NULL,
	"created_at" timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
	CONSTRAINT "user_feature_request_unique" UNIQUE("user_id","feature_request_id")
);
--> statement-breakpoint
CREATE TABLE "feature_request" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"vote_count" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE TABLE "feedback_submission" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"task_complexity_rating" integer NOT NULL,
	"interface_consistency_rating" integer NOT NULL,
	"response_time_rating" integer NOT NULL,
	"satisfaction_rating" integer NOT NULL,
	"usage_purposes" text NOT NULL,
	"usage_purpose_other" text,
	"completed_all_tasks" boolean NOT NULL,
	"created_at" timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
	CONSTRAINT "feedback_submission_user_id_unique" UNIQUE("user_id")
);
--> statement-breakpoint
CREATE TABLE "invite" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer,
	"banca_id" integer NOT NULL,
	"email_convidado" text NOT NULL,
	"role_convidado" text NOT NULL,
	"invite_hash" text,
	"status" text DEFAULT 'pending',
	"created_at" timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
	CONSTRAINT "invite_invite_hash_unique" UNIQUE("invite_hash")
);
--> statement-breakpoint
CREATE TABLE "reset_password" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"reset_password_hash" text,
	"created_at" timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"expires_at" timestamp NOT NULL,
	CONSTRAINT "reset_password_reset_password_hash_unique" UNIQUE("reset_password_hash")
);
--> statement-breakpoint
CREATE TABLE "session" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" integer,
	"expire" timestamp NOT NULL,
	"data" text
);
--> statement-breakpoint
CREATE TABLE "student_invitation" (
	"id" serial PRIMARY KEY NOT NULL,
	"email" text NOT NULL,
	"nome" text NOT NULL,
	"matricula" text NOT NULL,
	"invitation_hash" text NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"created_at" timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"invited_by" integer NOT NULL,
	"user_id" integer NOT NULL,
	CONSTRAINT "student_invitation_email_unique" UNIQUE("email"),
	CONSTRAINT "student_invitation_invitation_hash_unique" UNIQUE("invitation_hash")
);
--> statement-breakpoint
CREATE TABLE "teacher_invitation" (
	"id" serial PRIMARY KEY NOT NULL,
	"email" text NOT NULL,
	"nome" text NOT NULL,
	"invitation_hash" text NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"created_at" timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"expires_at" timestamp NOT NULL,
	"invited_by" integer NOT NULL,
	"user_id" integer,
	CONSTRAINT "teacher_invitation_email_unique" UNIQUE("email"),
	CONSTRAINT "teacher_invitation_invitation_hash_unique" UNIQUE("invitation_hash")
);
--> statement-breakpoint
CREATE TABLE "usuario_banca" (
	"id" serial PRIMARY KEY NOT NULL,
	"id_usuario" integer NOT NULL,
	"id_banca" integer NOT NULL,
	"role" "usuario_banca_role" NOT NULL,
	"nota" text
);
--> statement-breakpoint
ALTER TABLE "banca" ADD CONSTRAINT "banca_orientador_id_usuario_id_fk" FOREIGN KEY ("orientador_id") REFERENCES "public"."usuario"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "banca" ADD CONSTRAINT "banca_curso_id_cursos_id_fk" FOREIGN KEY ("curso_id") REFERENCES "public"."cursos"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "banca" ADD CONSTRAINT "banca_aluno_id_usuario_id_fk" FOREIGN KEY ("aluno_id") REFERENCES "public"."usuario"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "banca_documento" ADD CONSTRAINT "banca_documento_id_banca_banca_id_fk" FOREIGN KEY ("id_banca") REFERENCES "public"."banca"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "banca_documento" ADD CONSTRAINT "banca_documento_id_documento_documento_id_fk" FOREIGN KEY ("id_documento") REFERENCES "public"."documento"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "feature_request_vote" ADD CONSTRAINT "feature_request_vote_user_id_usuario_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."usuario"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "feature_request_vote" ADD CONSTRAINT "feature_request_vote_feature_request_id_feature_request_id_fk" FOREIGN KEY ("feature_request_id") REFERENCES "public"."feature_request"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "feature_request" ADD CONSTRAINT "feature_request_user_id_usuario_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."usuario"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "feedback_submission" ADD CONSTRAINT "feedback_submission_user_id_usuario_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."usuario"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "invite" ADD CONSTRAINT "invite_user_id_usuario_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."usuario"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "invite" ADD CONSTRAINT "invite_banca_id_banca_id_fk" FOREIGN KEY ("banca_id") REFERENCES "public"."banca"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reset_password" ADD CONSTRAINT "reset_password_user_id_usuario_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."usuario"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "session" ADD CONSTRAINT "session_user_id_usuario_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."usuario"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "student_invitation" ADD CONSTRAINT "student_invitation_invited_by_usuario_id_fk" FOREIGN KEY ("invited_by") REFERENCES "public"."usuario"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "student_invitation" ADD CONSTRAINT "student_invitation_user_id_usuario_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."usuario"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "teacher_invitation" ADD CONSTRAINT "teacher_invitation_invited_by_usuario_id_fk" FOREIGN KEY ("invited_by") REFERENCES "public"."usuario"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "teacher_invitation" ADD CONSTRAINT "teacher_invitation_user_id_usuario_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."usuario"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "usuario_banca" ADD CONSTRAINT "usuario_banca_id_usuario_usuario_id_fk" FOREIGN KEY ("id_usuario") REFERENCES "public"."usuario"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "usuario_banca" ADD CONSTRAINT "usuario_banca_id_banca_banca_id_fk" FOREIGN KEY ("id_banca") REFERENCES "public"."banca"("id") ON DELETE no action ON UPDATE no action;