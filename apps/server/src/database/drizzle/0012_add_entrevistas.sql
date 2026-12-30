CREATE TABLE "entrevista" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"data" date NOT NULL,
	"horario" time NOT NULL,
	"grupo" integer NOT NULL,
	"area" "area" NOT NULL,
	"link" text NOT NULL,
	"created_by" uuid NOT NULL,
	"updated_by" uuid NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);--> statement-breakpoint
CREATE TABLE "entrevista_responsavel" (
	"entrevista_id" uuid NOT NULL,
	"usuario_id" uuid NOT NULL,
	CONSTRAINT "entrevista_responsavel_pk" PRIMARY KEY("entrevista_id","usuario_id")
);--> statement-breakpoint
ALTER TABLE "entrevista"
	ADD CONSTRAINT "entrevista_created_by_usuario_id_fk"
	FOREIGN KEY ("created_by") REFERENCES "public"."usuario"("id")
	ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "entrevista"
	ADD CONSTRAINT "entrevista_updated_by_usuario_id_fk"
	FOREIGN KEY ("updated_by") REFERENCES "public"."usuario"("id")
	ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "entrevista_responsavel"
	ADD CONSTRAINT "entrevista_responsavel_entrevista_id_entrevista_id_fk"
	FOREIGN KEY ("entrevista_id") REFERENCES "public"."entrevista"("id")
	ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "entrevista_responsavel"
	ADD CONSTRAINT "entrevista_responsavel_usuario_id_usuario_id_fk"
	FOREIGN KEY ("usuario_id") REFERENCES "public"."usuario"("id")
	ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "entrevista_data_idx" ON "entrevista" USING btree ("data");--> statement-breakpoint
CREATE INDEX "entrevista_area_idx" ON "entrevista" USING btree ("area");--> statement-breakpoint
ALTER TABLE "entrevista" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "entrevista_responsavel" ENABLE ROW LEVEL SECURITY;