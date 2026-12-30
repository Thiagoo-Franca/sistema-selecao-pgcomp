import { AREAPGCOMP, AREAS, GRU_STATUS, TIPO_ALUNO } from "@tcc/shared";
import { relations, sql } from "drizzle-orm";
import {
  boolean,
  date,
  index,
  integer,
  numeric,
  pgEnum,
  pgTable,
  primaryKey,
  serial,
  text,
  timestamp,
  time,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

export const tipoCursoEnum = pgEnum("tipo_curso", ["doutorado", "mestrado"]);

export type TipoCurso = (typeof tipoCursoEnum.enumValues)[number];

export const areaEnum = pgEnum("area", AREAS);
export type Area = (typeof areaEnum.enumValues)[number];
export const gruStatusEnum = pgEnum("gru_status", GRU_STATUS);

export const areaPgcompEnum = pgEnum("area_pgcomp", AREAPGCOMP);
export type AreaPgcomp = (typeof areaPgcompEnum.enumValues)[number];

export const tipoAlunoEnum = pgEnum("tipo_aluno", TIPO_ALUNO);

export const NotaMestrado = pgTable("nota_mestrado", {
  id: serial("id").primaryKey(),
  idCandidato: uuid("id_candidato")
    .notNull()
    .references(() => CandidatoMestrado.id, { onDelete: "cascade" })
    .unique(), // garante 1:1 com o candidato
  avaliado: boolean("avaliado").notNull().default(false),
  notaFinal: numeric("nota_final", { precision: 5, scale: 2, mode: "number" }),
  formulaVersion: integer("formula_version").notNull().default(1),
  avaliadoEm: timestamp("avaliado_em"),
  avaliadoPorId: uuid("avaliado_por_id").references(() => Users.id, {
    onDelete: "set null",
  }),
  aprovadosEtapaI: boolean("aprovados_etapa_i"),
  aprovadoEtapaII: boolean("aprovado_etapa_ii"),
  auditado: boolean("auditado").notNull().default(false),
  auditadoEm: timestamp("auditado_em"),
  auditadoPorId: uuid("auditado_por_id").references(() => Users.id, {
    onDelete: "set null",
  }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),

  gradLink: text("grad_link"),
  grad: numeric("grad", { mode: "number" }),

  area: numeric("area", { mode: "number" }),

  enadeLink: text("enade_link"),
  enade: numeric("enade", { mode: "number" }),

  a1a2a3a4Link: text("a1a2a3a4_link"),
  a1a2a3a4: numeric("a1a2a3a4", { mode: "number" }),

  b1b2b3b4Link: text("b1b2b3b4_link"),
  b1b2b3b4: numeric("b1b2b3b4", { mode: "number" }),

  icItLink: text("ic_it_link"),
  icIt: numeric("ic_it", { mode: "number" }),

  poscompLink: text("poscomp_link"),
  poscomp: numeric("poscomp", { mode: "number" }),

  disciplinaPosCapes6MaisLink: text("disciplina_pos_capes_6_mais_link"),
  disciplinaPosCapes6Mais: numeric("disciplina_pos_capes_6_mais", {
    mode: "number",
  }),
  disciplinaPosCapes3a5Link: text("disciplina_pos_capes_3_a_5_link"),
  disciplinaPosCapes3a5: numeric("disciplina_pos_capes_3_a_5", {
    mode: "number",
  }),
  notaEtapaII: numeric("nota_etapa_ii", { mode: "number" }),
});

export type InsertNotaMestrado = typeof NotaMestrado.$inferInsert;
export type SelectNotaMestrado = typeof NotaMestrado.$inferSelect;

// Notas específicas da avaliação de candidatos ao doutorado.
export const NotaDoutorado = pgTable("nota_doutorado", {
  id: serial("id").primaryKey(),
  idCandidato: uuid("id_candidato")
    .notNull()
    .references(() => CandidatoDoutorado.id, { onDelete: "cascade" })
    .unique(), // garante 1:1 com o candidato
  avaliado: boolean("avaliado").notNull().default(false),
  notaFinal: numeric("nota_final", { precision: 5, scale: 2, mode: "number" }),
  formulaVersion: integer("formula_version").notNull().default(1),
  avaliadoEm: timestamp("avaliado_em"),
  avaliadoPorId: uuid("avaliado_por_id").references(() => Users.id, {
    onDelete: "set null",
  }),
  aprovadosEtapaI: boolean("aprovados_etapa_i"),
  aprovadoEtapaII: boolean("aprovado_etapa_ii"),
  auditado: boolean("auditado").notNull().default(false),
  auditadoEm: timestamp("auditado_em"),
  auditadoPorId: uuid("auditado_por_id").references(() => Users.id, {
    onDelete: "set null",
  }),

  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),

  msc: numeric("msc", { mode: "number" }), // Nota do mestrado

  areaFormacaoGraduacao: text("area_formacao_graduacao"), // Nome do curso de graduação
  fatorAreaFormacaoGraduacao: numeric("fator_area_formacao_graduacao", {
    mode: "number",
  }),

  conceitoCapesMestrado: numeric("conceito_capes_mestrado", { mode: "number" }), // 0,1,2,3,4,5,6,7
  a1a2a3a4: numeric("a1a2a3a4", { mode: "number" }),
  a1a2a3a4Link: text("a1a2a3a4_link"),

  b1b2b3b4: numeric("b1b2b3b4", { mode: "number" }),
  b1b2b3b4Link: text("b1b2b3b4_link"),

  notaAnteprojeto: numeric("nota_anteprojeto", { mode: "number" }),
  anteprojetoLink: text("anteprojeto_link"),
});

export type InsertNotaDoutorado = typeof NotaDoutorado.$inferInsert;
export type SelectNotaDoutorado = typeof NotaDoutorado.$inferSelect;

const candidatoBaseColumns = {
  id: uuid("id").primaryKey().defaultRandom(),
  numeroInscricao: text("numero_inscricao"),
  dataInscricao: timestamp("data_inscricao"),
  cpf: text("cpf"),
  nome: text("nome").notNull(),
  email: text("email"),
  solicitouIsencaoTaxaInscricao: boolean("solicitou_isencao_taxa_inscricao")
    .notNull()
    .default(false),

  isencaoComprovanteLink: text("isencao_comprovante_link"),
  isencaoAprovada: text("isencao_aprovada").notNull().default("nao-avaliado"), // "sim", "nao", "nao-solicitou", "nao-avaliado"
  isencaoAprovadaLink: text("isencao_aprovada_link"),

  gru: text("gru").notNull().default("nao-avaliado"), // "sim", "nao", "nao-solicitou", "nao-avaliado"
  gruLink: text("gru_link"), // Link para PDF do GRU pago

  homologa: boolean("homologa"),
  especiais: boolean("especiais"),
  cotas: boolean("cotas"),
  supra: boolean("supra"),

  // A planilha do SIGAA só traz alunos regulares; o formato do aluno especial ainda será definido.
  tipoAluno: tipoAlunoEnum("tipo_aluno").notNull().default("regular"),

  avaliadorId: uuid("avaliador_id").references(() => Users.id, {
    onDelete: "set null",
  }),
  auditorId: uuid("auditor_id").references(() => Users.id, {
    onDelete: "set null",
  }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
};

export const CandidatoDoutorado = pgTable(
  "candidato_doutorado",
  {
    ...candidatoBaseColumns,
    tipoCurso: tipoCursoEnum("tipo_curso").default("doutorado").notNull(),
    areaPgcomp: areaPgcompEnum("area_pgcomp"), // Pode vir a ser um enum, mas por enquanto é texto livre

    historicoMestradoLink: text("historico_mestrado").notNull(), // link para PDF do histórico do mestrado
    orientadorMestrado: text("orientador_mestrado"), // Pode ser nome do orientador ou link para PDF do histórico do mestrado com o nome do orientador

    primeiraOpcaoOrientador: text("primeira_opcao_orientador"),
    segundaOpcaoOrientador: text("segunda_opcao_orientador"),
    terceiraOpcaoOrientador: text("terceira_opcao_orientador"),

    nomeUniversidadeMestrado: text("nome_universidade_mestrado").notNull(), // Ex: 'Universidade Federal da Bahia', 'Universidade de São Paulo', etc.
    nomeCursoMestrado: text("nome_curso_mestrado").notNull(), // Ex: 'Ciência da Computação', 'Engenharia de Software', etc.
    cidadeMestrado: text("cidade_mestrado"),
  },
  (table) => ({
    numeroInscricaoUnique: unique(
      "candidato_doutorado_numero_inscricao_unique",
    ).on(table.numeroInscricao),
    cpfUnique: unique("candidato_doutorado_cpf_unique").on(table.cpf),
    emailUnique: unique("candidato_doutorado_email_unique").on(table.email),
    avaliadorIdIdx: index("candidato_doutorado_avaliador_id_idx").on(
      table.avaliadorId,
    ),
    auditorIdIdx: index("candidato_doutorado_auditor_id_idx").on(
      table.auditorId,
    ),
  }),
);

export type InsertCandidatoDoutorado = typeof CandidatoDoutorado.$inferInsert;
export type SelectCandidatoDoutorado = typeof CandidatoDoutorado.$inferSelect;

export const CandidatoMestrado = pgTable(
  "candidato_mestrado",
  {
    ...candidatoBaseColumns,
    tipoCurso: tipoCursoEnum("tipo_curso").default("mestrado").notNull(),
    primeiraAreaPreferencia: areaEnum("primeira_area_preferencia"),
    segundaAreaPreferencia: areaEnum("segunda_area_preferencia"),

    cidadeResidencia: text("cidade_residencia"),
    universidade: text("universidade"),
    curso: text("curso"),
    cidadeGraduacao: text("cidade_graduacao"),
  },
  (table) => ({
    numeroInscricaoUnique: unique(
      "candidato_mestrado_numero_inscricao_unique",
    ).on(table.numeroInscricao),
    cpfUnique: unique("candidato_mestrado_cpf_unique").on(table.cpf),
    emailUnique: unique("candidato_mestrado_email_unique").on(table.email),
    avaliadorIdIdx: index("candidato_mestrado_avaliador_id_idx").on(
      table.avaliadorId,
    ),
    auditorIdIdx: index("candidato_mestrado_auditor_id_idx").on(
      table.auditorId,
    ),
  }),
);

export type InsertCandidatoMestrado = typeof CandidatoMestrado.$inferInsert;
export type SelectCandidatoMestrado = typeof CandidatoMestrado.$inferSelect;

export const userRole = pgEnum("user_role", ["TEACHER", "ADMIN"]);
export type UserRole = (typeof userRole.enumValues)[number];
export const Users = pgTable("usuario", {
  id: uuid("id").primaryKey().defaultRandom(),
  passwordHash: text("password_hash").notNull(),
  email: text("email").notNull().unique(),
  nome: text("nome").notNull(),
  school: text("school").notNull(), // Ex: Instituto de Computação
  matricula: text("matricula").notNull(),
  areas: areaEnum("areas").array(), // Ex: ["CVIS", "CD"]
  academicTitle: text("academic_title").notNull(), // Ex: Doutorado
  ativo: boolean("ativo").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
  role: userRole("role").notNull(),
});
export type InsertUser = typeof Users.$inferInsert;
export type SelectUser = typeof Users.$inferSelect;

export const Entrevistas = pgTable(
  "entrevista",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    data: date("data").notNull(),
    horario: time("horario").notNull(),
    grupo: integer("grupo").notNull(),
    area: areaEnum("area").notNull(),
    link: text("link").notNull(),
    createdBy: uuid("created_by")
      .notNull()
      .references(() => Users.id, { onDelete: "restrict" }),
    updatedBy: uuid("updated_by")
      .notNull()
      .references(() => Users.id, { onDelete: "restrict" }),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at")
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index("entrevista_data_idx").on(table.data),
    index("entrevista_area_idx").on(table.area),
  ],
).enableRLS();
export type InsertEntrevista = typeof Entrevistas.$inferInsert;
export type SelectEntrevista = typeof Entrevistas.$inferSelect;

export const EntrevistaResponsavel = pgTable(
  "entrevista_responsavel",
  {
    entrevistaId: uuid("entrevista_id")
      .notNull()
      .references(() => Entrevistas.id, { onDelete: "cascade" }),
    usuarioId: uuid("usuario_id")
      .notNull()
      .references(() => Users.id, { onDelete: "cascade" }),
  },
  (table) => [
    primaryKey({
      columns: [table.entrevistaId, table.usuarioId],
      name: "entrevista_responsavel_pk",
    }),
  ],
).enableRLS();
export type InsertEntrevistaResponsavel =
  typeof EntrevistaResponsavel.$inferInsert;
export type SelectEntrevistaResponsavel =
  typeof EntrevistaResponsavel.$inferSelect;

export const resetPasswords = pgTable("reset_password", {
  id: serial("id").primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => Users.id),
  resetPasswordHash: text("reset_password_hash").unique(),
  createdAt: timestamp("created_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
  expiresAt: timestamp("expires_at").notNull(), // Adicionado para controle
});

// Refresh tokens opacos: só o sha256 é guardado. `familyId` agrupa a cadeia
// de rotação de uma sessão (login), para revogar a sessão inteira em caso de reuso.
export const refreshTokens = pgTable(
  "refresh_token",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => Users.id, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull().unique(),
    familyId: uuid("family_id").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    revokedAt: timestamp("revoked_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [
    index("refresh_token_user_id_idx").on(table.userId),
    index("refresh_token_family_id_idx").on(table.familyId),
  ],
).enableRLS();
export type InsertRefreshToken = typeof refreshTokens.$inferInsert;
export type SelectRefreshToken = typeof refreshTokens.$inferSelect;

// === FEEDBACK SYSTEM ===

export const feedbackSubmissions = pgTable("feedback_submission", {
  id: serial("id").primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => Users.id)
    .unique(), // Only one feedback per user
  taskComplexityRating: integer("task_complexity_rating").notNull(), // 1-5 scale
  interfaceConsistencyRating: integer("interface_consistency_rating").notNull(), // 1-5 scale
  responseTimeRating: integer("response_time_rating").notNull(), // 1-5 scale
  satisfactionRating: integer("satisfaction_rating").notNull(), // 1-5 scale
  usagePurposes: text("usage_purposes").notNull(), // JSON array of strings
  usagePurposeOther: text("usage_purpose_other"), // Custom text when "Other" is selected
  completedAllTasks: boolean("completed_all_tasks").notNull(),
  createdAt: timestamp("created_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
});
export type InsertFeedbackSubmission = typeof feedbackSubmissions.$inferInsert;
export type SelectFeedbackSubmission = typeof feedbackSubmissions.$inferSelect;

export const featureRequests = pgTable("feature_request", {
  id: serial("id").primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => Users.id),
  title: text("title").notNull(),
  description: text("description").notNull(),
  voteCount: integer("vote_count").notNull().default(0),
  createdAt: timestamp("created_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
});
export type InsertFeatureRequest = typeof featureRequests.$inferInsert;
export type SelectFeatureRequest = typeof featureRequests.$inferSelect;

export const featureRequestVotes = pgTable(
  "feature_request_vote",
  {
    id: serial("id").primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => Users.id),
    featureRequestId: integer("feature_request_id")
      .notNull()
      .references(() => featureRequests.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at")
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => {
    return {
      userFeatureRequestUnique: unique("user_feature_request_unique").on(
        table.userId,
        table.featureRequestId,
      ),
    };
  },
);
export type InsertFeatureRequestVote = typeof featureRequestVotes.$inferInsert;
export type SelectFeatureRequestVote = typeof featureRequestVotes.$inferSelect;

// === DEFINIÇÃO DAS RELAÇÕES ===

export const entrevistasRelations = relations(Entrevistas, ({ one, many }) => ({
  createdByUser: one(Users, {
    fields: [Entrevistas.createdBy],
    references: [Users.id],
    relationName: "entrevista_created_by",
  }),
  updatedByUser: one(Users, {
    fields: [Entrevistas.updatedBy],
    references: [Users.id],
    relationName: "entrevista_updated_by",
  }),
  responsaveis: many(EntrevistaResponsavel),
}));

export const entrevistaResponsavelRelations = relations(
  EntrevistaResponsavel,
  ({ one }) => ({
    entrevista: one(Entrevistas, {
      fields: [EntrevistaResponsavel.entrevistaId],
      references: [Entrevistas.id],
    }),
    usuario: one(Users, {
      fields: [EntrevistaResponsavel.usuarioId],
      references: [Users.id],
    }),
  }),
);

export const resetPasswordsRelations = relations(resetPasswords, ({ one }) => ({
  usuario: one(Users, {
    fields: [resetPasswords.userId],
    references: [Users.id],
  }),
}));

// Relações para feedback submissions
export const feedbackSubmissionsRelations = relations(
  feedbackSubmissions,
  ({ one }) => ({
    user: one(Users, {
      fields: [feedbackSubmissions.userId],
      references: [Users.id],
    }),
  }),
);

// Relações para feature requests
export const featureRequestsRelations = relations(
  featureRequests,
  ({ one, many }) => ({
    user: one(Users, {
      fields: [featureRequests.userId],
      references: [Users.id],
    }),
    votes: many(featureRequestVotes),
  }),
);

// Relações para feature request votes
export const featureRequestVotesRelations = relations(
  featureRequestVotes,
  ({ one }) => ({
    user: one(Users, {
      fields: [featureRequestVotes.userId],
      references: [Users.id],
    }),
    featureRequest: one(featureRequests, {
      fields: [featureRequestVotes.featureRequestId],
      references: [featureRequests.id],
    }),
  }),
);
