ALTER TABLE "nota_mestrado" ADD COLUMN "auditado" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "nota_mestrado" ADD COLUMN "auditado_em" timestamp;--> statement-breakpoint
ALTER TABLE "nota_mestrado" ADD COLUMN "auditado_por_id" uuid;--> statement-breakpoint
ALTER TABLE "nota_doutorado" ADD COLUMN "auditado" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "nota_doutorado" ADD COLUMN "auditado_em" timestamp;--> statement-breakpoint
ALTER TABLE "nota_doutorado" ADD COLUMN "auditado_por_id" uuid;--> statement-breakpoint
ALTER TABLE "nota_mestrado" ADD CONSTRAINT "nota_mestrado_auditado_por_id_usuario_id_fk" FOREIGN KEY ("auditado_por_id") REFERENCES "public"."usuario"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "nota_doutorado" ADD CONSTRAINT "nota_doutorado_auditado_por_id_usuario_id_fk" FOREIGN KEY ("auditado_por_id") REFERENCES "public"."usuario"("id") ON DELETE set null ON UPDATE no action;
