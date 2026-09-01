import { relations, sql } from "drizzle-orm"
import { boolean, integer, numeric, pgEnum, pgTable, serial, text, timestamp, unique } from "drizzle-orm/pg-core"

export const tipoCursoEnum = pgEnum("tipo_curso", ["Doutorado", "Mestrado"])
export type TipoCurso = (typeof tipoCursoEnum.enumValues)[number]

export const sexoEnum = pgEnum("sexo", ["Masculino", "Feminino", "Outro"])
export type Sexo = (typeof sexoEnum.enumValues)[number]

export const estadoCivilEnum = pgEnum("estado_civil", ["Solteiro", "Casado", "Divorciado"])
export type EstadoCivil = (typeof estadoCivilEnum.enumValues)[number]

export const AreaPreferencia = pgEnum("area_preferencia", [
  "CVIS - Computação Visual",
  "CD - Ciência de Dados",
  "ICOT - Inteligência Computacional e Otimização",
  "SIBW - Sistemas de Informação, Banco de Dados Web",
  "IEDU - Informática & Educação",
  "ES - Engenharia de Software",
  "RCSD - Redes de Computadores e Sistemas Distribuídos",
  "SCTR - Sistemas Ciberfísicos e de Tempo Real",
  "SSEG - Segurança de Sistemas e Redes",
])
export type AreaPreferencia = (typeof AreaPreferencia.enumValues)[number]

const candidatoBaseColumns = {
  // dados da inscricao
  id: serial("id").primaryKey(),
  numeroInscricao: text("numero_inscricao").notNull(),
  status: text("status").notNull(), // Ex: 'Inscricao Submetida', 'Aprovada', 'Rejeitada'
  dataInscricao: timestamp("data_inscricao").notNull(),
  
  // pontuacao e classificacao
  avaliado: boolean("avaliado").notNull().default(false),

  // dados pessoais
  cpf: text("cpf").notNull(),
  sexo: sexoEnum("sexo").notNull(), // Ex: 'Masculino', 'Feminino', 'Outro'
  nome: text("nome").notNull(),
  estadoCivil: estadoCivilEnum("estado_civil").notNull(), // Ex: 'Solteiro', 'Casado', 'Divorciado'
  email: text("email").notNull(),
  dataNascimento: timestamp("data_nascimento").notNull(),
  raca: text("raca").notNull(), // Ex: 'Branco', 'Preto', 'Pardo', 'Amarelo', 'Indígena'
  nomeMae: text("nome_mae").notNull(),
  nomePai: text("nome_pai"),
  tipoEscolaEnsinoMedio: text("tipo_escola_ensino_medio").notNull(), // Ex: 'Publica', 'Privada', 'Particular'

  // naturalidade
  pais: text("pais").notNull(), // Ex: 'Brasil', 'Argentina', etc.
  estado: text("estado").notNull(), // Ex: 'Bahia', 'São Paulo', etc.
  municipio: text("municipio").notNull(), // Ex: 'Salvador', 'Rio de Janeiro', etc.

  // documentos
  rg: text("rg").notNull(),
  orgaoExpedidor: text("orgao_expedidor").notNull(), // Ex: 'SSP', 'DETRAN', etc.
  estadoExpedicao: text("estado_expedicao").notNull(), // Ex: 'Bahia', 'São Paulo', etc.
  dataExpedicao: timestamp("data_expedicao").notNull(),
  tituloEleitor: text("titulo_eleitor").notNull(),
  secaoEleitoral: text("secao_eleitoral").notNull(),
  zonaEleitoral: text("zona_eleitoral"),
  passaporte: text("passaporte"),

  // endereco
  cep: text("cep").notNull(),
  logradouro: text("logradouro").notNull(),
  bairro: text("bairro").notNull(),
  complemento: text("complemento"),
  estadoEndereco: text("estado_endereco").notNull(), // Ex: 'Bahia', 'São Paulo', etc.
  municipioEndereco: text("municipio_endereco").notNull(), // Ex: 'Salvador', 'Rio de Janeiro', etc.
  telefoneFixo: text("telefone_fixo"),
  telefoneCelular: text("telefone_celular").notNull(),

  // outras informacoes para o processo seletivo
  linhaPesquisa: text("linha_pesquisa").notNull(), // Ex: 'Inteligência Artificial', 'Sistemas de Informação', etc.

  // formulario de inscricao para mestrado/doutorado em ciencia da computacao
  comprovantePagTaxaInscricao: text("comprovante_pag_taxa_inscricao").notNull(), // link para PDF do comprovante
  copiaCPF: text("copia_cpf").notNull(), // link para PDF da cópia do CPF
  copiaPassaporteOuRNE: text("copia_passaporte_ou_rne"), // link para PDF da cópia do passaporte ou RNE, apenas para estrangeiros
  copiaDocumentoIdentificacao: text("copia_documento_identificacao"), // link para PDF da cópia do RG ou CNH, apenas para brasileiros
  solicitouIsencaoTaxaInscricao: boolean("solicitou_isencao_taxa_inscricao").notNull().default(false),
  comprovacaoPesquisas: text("comprovacao_pesquisas").notNull(), // link para PDF de comprovação de participação em pesquisas, publicações, etc.
  possuiNecessidadesEspeciais: boolean("possui_necessidades_especiais").notNull().default(false),
  vagasNegrosPardos: boolean("vagas_negros_pardos").notNull().default(false),
  vagasSupranumerarias: boolean("vagas_supranumerarias").notNull().default(false),
}

export const CandidatoDoutorado = pgTable("candidato_doutorado", {
  ...candidatoBaseColumns,
  numeroInscricao: text("numero_inscricao").notNull().unique("candidato_doutorado_numero_inscricao_unique"),
  cpf: text("cpf").notNull().unique("candidato_doutorado_cpf_unique"),
  email: text("email").notNull().unique("candidato_doutorado_email_unique"),
  rg: text("rg").notNull().unique("candidato_doutorado_rg_unique"),
  tituloEleitor: text("titulo_eleitor").notNull().unique("candidato_doutorado_titulo_eleitor_unique"),
  passaporte: text("passaporte").unique("candidato_doutorado_passaporte_unique"),

  // dados inscricao
  tipoCurso: tipoCursoEnum("tipo_curso").default("Doutorado").notNull(),

  // endereco
  numero: text("numero").notNull(),

  // formulario de inscricao para doutorado em ciencia da computacao
  historicoGraduacao: text("historico_graduacao").notNull(), // link para PDF do histórico da graduação
  copiaDiplomaMestrado: text("copia_diploma_mestrado").notNull(), // link para PDF da cópia do diploma do mestrado ou declaracao de conclusão
  historicoMestrado: text("historico_mestrado").notNull(), // link para PDF do histórico do mestrado ou declaração de conclusão
  nomeUniversidadeMestrado: text("nome_universidade_mestrado").notNull(), // Ex: 'Universidade Federal da Bahia', 'Universidade de São Paulo', etc.
  nomeCursoMestrado: text("nome_curso_mestrado").notNull(), // Ex: 'Ciência da Computação', 'Engenharia de Software', etc.
  // falta comprovações de pesquisa
  anteprojetoTese: text("anteprojeto_tese").notNull(), // Link para PDF do anteprojeto de tese
  conceitoCapesMestrado: text("conceito_capes_mestrado"), // Ex: '3', '4', '5', etc.
  primeiraOpcaoOrientador: text("primeira_opcao_orientador").notNull(),
  segundaOpcaoOrientador: text("segunda_opcao_orientador").notNull(),
  terceiraOpcaoOrientador: text("terceira_opcao_orientador").notNull(),
})

export const CandidatoMestrado = pgTable("candidato_mestrado", {
  ...candidatoBaseColumns,
  numeroInscricao: text("numero_inscricao").notNull().unique("candidato_mestrado_numero_inscricao_unique"),
  cpf: text("cpf").notNull().unique("candidato_mestrado_cpf_unique"),
  email: text("email").notNull().unique("candidato_mestrado_email_unique"),
  rg: text("rg").notNull().unique("candidato_mestrado_rg_unique"),
  tituloEleitor: text("titulo_eleitor").notNull().unique("candidato_mestrado_titulo_eleitor_unique"),
  passaporte: text("passaporte").unique("candidato_mestrado_passaporte_unique"),

  // dados da inscricao
  tipoCurso: tipoCursoEnum("tipo_curso").default("Mestrado").notNull(),

  // formulario de inscricao para mestrado em ciencia da computacao
  copiaDiplomaGraduacao: text("copia_diploma_graduacao").notNull(), // link para PDF da cópia do diploma da graduação
  historicoGraduacao: text("historico_graduacao").notNull(), // link para PDF do histórico da graduação
  nomeUniversidadeGraduacao: text("nome_universidade_graduacao").notNull(), // Ex: 'Universidade Federal da Bahia', 'Universidade de São Paulo', etc.
  nomeCursoGraduacao: text("nome_curso_graduacao").notNull(), // Ex: 'Ciência da Computação', 'Engenharia de Software', etc.
  cidadeOndeRealizouGraduacao: text("cidade_onde_realizou_graduacao").notNull(), // Ex: 'Salvador', 'São Paulo', etc.
  enadeDoCursoGraduacao: text("enade_do_curso_graduacao").notNull(), // link  para enedade so curos de graduacao, portal EMEC
  valorDoEnadeDoCursoGraduacao: text("valor_do_enade_do_curso_graduacao").notNull(), // Ex: '3.5', '4.0', etc.
  notaPOSCOMP: text("nota_poscomp"),
  primeiraAreaPreferencia: AreaPreferencia("primeira_area_preferencia").notNull(),
  segundaAreaPreferencia: AreaPreferencia("segunda_area_preferencia"),
  cartaMotivacao: text("carta_motivacao").notNull(), // Link para PDF 
})

export const userRole = pgEnum("user_role", ["STUDENT", "TEACHER", "ADMIN"])
export type UserRole = (typeof userRole.enumValues)[number]
export const Users = pgTable("usuario", {
  id: serial("id").primaryKey(),
  passwordHash: text("password_has").notNull(), // Nome da coluna original era password_has
  email: text("email").notNull().unique(),
  nome: text("nome").notNull(),
  school: text("school").notNull(), // Ex: Instituto de Computação
  matricula: text("matricula").notNull(),
  academicTitle: text("academic_title").notNull(), // Ex: Doutorado
  createdAt: timestamp("created_at").notNull(),
  updatedAt: timestamp("updated_at").notNull(),
  role: userRole("role").notNull(),
})
export type InsertUser = typeof Users.$inferInsert
export type SelectUser = typeof Users.$inferSelect

export const Cursos = pgTable("cursos", {
  id: serial("id").primaryKey(),
  nome: text("nome").notNull(),
  sigla: text("sigla").notNull().unique(), // Ex: 'BCC', 'ENGCOMP'
  // Adicionar outros campos como coordenacao, disciplina principal, etc., se necessário
})
export type InsertCurso = typeof Cursos.$inferInsert
export type SelectCurso = typeof Cursos.$inferSelect

export const modalidadeEnum = pgEnum("modalidade", ["remoto", "local"])
export const Bancas = pgTable(
  "banca",
  {
    id: serial("id").primaryKey(),
    // user_id no dump original parece redundante se temos a relação N:N em usuario_banca
    // Mantendo por ora para refletir o dump, mas pode ser removido.
    // userId: int('user_id').notNull().references(() => usuarios.id), // FK para usuario (Proprietário?)
    orientadorId: integer("orientador_id")
      .notNull()
      .references(() => Users.id),
    cursoId: integer("curso_id")
      .notNull()
      .references(() => Cursos.id), // FK para curso (ajustado de text)
    autor: text("autor").notNull(), // Nome do autor/aluno principal
    alunoId: integer("aluno_id")
      .notNull()
      .references(() => Users.id),
    matricula: text("matricula"), // Matrícula do autor/aluno principal
    turma: text("turma").notNull(),
    periodoAcademico: text("periodo_academico").notNull(),
    tituloTrabalho: text("titulo_trabalho").notNull(),
    resumo: text("resumo").notNull(),
    abstract: text("abstract").notNull(),
    palavrasChave: text("palavras_chave").notNull(),
    dataRealizacao: timestamp("data_realizacao").notNull(),
    notaFinal: text("nota_final"),
    local: text("local"), // Room or Meeting Link
    modalidade: modalidadeEnum("modalidade").notNull(), // 'remoto' or 'local'
    visible: boolean("visible").notNull().default(true),
  },
  (table) => {
    return {
      alunoCursoUnique: unique("aluno_curso_unique").on(table.alunoId, table.cursoId),
    }
  }
)
export type InsertBanca = typeof Bancas.$inferInsert
export type SelectBanca = typeof Bancas.$inferSelect

export const documentos = pgTable("documento", {
  id: serial("id").primaryKey(),
  path: text("path"), // Caminho no storage
  descricao: text("descricao").notNull(), // Nome original do arquivo?
  status: text("status").notNull(), // Ex: 'pending', 'approved', 'rejected'
  dataSubmissao: timestamp("data_submissao").notNull(),
})

export const invites = pgTable("invite", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => Users.id), // Quem foi convidado (opcional até aceitar?)
  bancaId: integer("banca_id")
    .notNull()
    .references(() => Bancas.id), // Para qual banca
  emailConvidado: text("email_convidado").notNull(), // Email para onde o convite foi enviado
  roleConvidado: text("role_convidado").notNull(), // Papel oferecido (orientador, avaliador)
  inviteHash: text("invite_hash").unique(), // Hash único do convite
  status: text("status").default("pending"), // Ex: pending, accepted, expired
  createdAt: timestamp("created_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
})

export const resetPasswords = pgTable("reset_password", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => Users.id),
  resetPasswordHash: text("reset_password_hash").unique(),
  createdAt: timestamp("created_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
  expiresAt: timestamp("expires_at").notNull(), // Adicionado para controle
})

export const teacherInvitations = pgTable("teacher_invitation", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  nome: text("nome").notNull(),
  invitationHash: text("invitation_hash").unique().notNull(),
  status: text("status").default("pending").notNull(), // pending, used, expired
  createdAt: timestamp("created_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
  expiresAt: timestamp("expires_at").notNull(),
  invitedBy: integer("invited_by")
    .notNull()
    .references(() => Users.id), // Admin who sent the invitation
  userId: integer("user_id").references(() => Users.id), // Set when account is created
})
export type InsertTeacherInvitation = typeof teacherInvitations.$inferInsert
export type SelectTeacherInvitation = typeof teacherInvitations.$inferSelect

export const studentInvitations = pgTable("student_invitation", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  nome: text("nome").notNull(),
  matricula: text("matricula").notNull(),
  invitationHash: text("invitation_hash").unique().notNull(),
  status: text("status").default("pending").notNull(), // pending, used
  createdAt: timestamp("created_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
  invitedBy: integer("invited_by")
    .notNull()
    .references(() => Users.id), // Teacher/Admin who sent the invitation
  userId: integer("user_id")
    .notNull()
    .references(() => Users.id), // Stub Users row created with the invitation
})
export type InsertStudentInvitation = typeof studentInvitations.$inferInsert
export type SelectStudentInvitation = typeof studentInvitations.$inferSelect

export const sessions = pgTable("session", {
  id: text("id").primaryKey(), // Aumentado tamanho
  userId: integer("user_id").references(() => Users.id), // Associar sessão a usuário
  expire: timestamp("expire").notNull(),
  data: text("data"), // Usar text em vez de blob para JSON
  // token_access removido, geralmente gerenciado por JWT em header
})

export const usuarioBancaRole = pgEnum("usuario_banca_role", ["orientador", "coorientador", "aluno", "avaliador"])
export const usuariosBancas = pgTable("usuario_banca", {
  id: serial("id").primaryKey(),
  usuarioId: integer("id_usuario")
    .notNull()
    .references(() => Users.id),
  bancaId: integer("id_banca")
    .notNull()
    .references(() => Bancas.id),
  role: usuarioBancaRole("role").notNull(),
  nota: text("nota"),
  // Adicionar unique constraint para (usuarioId, bancaId) ?
})
export type InsertUsuarioBanca = typeof usuariosBancas.$inferInsert
export type SelectUsuarioBanca = typeof usuariosBancas.$inferSelect

export const bancasDocumentos = pgTable("banca_documento", {
  id: serial("id").primaryKey(),
  bancaId: integer("id_banca")
    .notNull()
    .$type<number>() // Explicitly cast to integer
    .references(() => Bancas.id, { onDelete: "cascade" }), // Ensure cascading deletes
  documentoId: integer("id_documento")
    .notNull()
    .references(() => documentos.id),
})

// === FEEDBACK SYSTEM ===

export const feedbackSubmissions = pgTable(
  "feedback_submission",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id")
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
  }
)
export type InsertFeedbackSubmission = typeof feedbackSubmissions.$inferInsert
export type SelectFeedbackSubmission = typeof feedbackSubmissions.$inferSelect

export const featureRequests = pgTable("feature_request", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => Users.id),
  title: text("title").notNull(),
  description: text("description").notNull(),
  voteCount: integer("vote_count").notNull().default(0),
  createdAt: timestamp("created_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
})
export type InsertFeatureRequest = typeof featureRequests.$inferInsert
export type SelectFeatureRequest = typeof featureRequests.$inferSelect

export const featureRequestVotes = pgTable(
  "feature_request_vote",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id")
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
      userFeatureRequestUnique: unique("user_feature_request_unique").on(table.userId, table.featureRequestId),
    }
  }
)
export type InsertFeatureRequestVote = typeof featureRequestVotes.$inferInsert
export type SelectFeatureRequestVote = typeof featureRequestVotes.$inferSelect

// === DEFINIÇÃO DAS RELAÇÕES ===

export const usuariosRelations = relations(Users, ({ one, many }) => ({
  sessoes: many(sessions),
  convitesEnviados: many(invites), // Se um admin pode convidar
  resetsSenha: many(resetPasswords),
  bancasAssociadas: many(usuariosBancas), // Relação através da tabela de junção
  teacherInvitationsSent: many(teacherInvitations),
  teacherInvitationReceived: one(teacherInvitations),
  feedbackSubmissions: many(feedbackSubmissions),
  featureRequests: many(featureRequests),
  featureRequestVotes: many(featureRequestVotes),
  // bancasCriadas: many(bancas), // Descomentar se banca.userId for mantido
}))

export const cursosRelations = relations(Cursos, ({ many }) => ({
  bancas: many(Bancas),
}))

export const bancasRelations = relations(Bancas, ({ one, many }) => ({
  orientador: one(Users, {
    fields: [Bancas.orientadorId],
    references: [Users.id],
  }),
  curso: one(Cursos, {
    fields: [Bancas.cursoId],
    references: [Cursos.id],
  }),
  // criador: one(usuarios, { // Descomentar se banca.userId for mantido
  //     fields: [bancas.userId],
  //     references: [usuarios.id],
  // }),
  membros: many(usuariosBancas), // Relação com usuários através da tabela de junção
  documentosAssociados: many(bancasDocumentos), // Relação com documentos através da tabela de junção
  convites: many(invites), // Convites relacionados a esta banca
}))

export const documentosRelations = relations(documentos, ({ many }) => ({
  bancasAssociadas: many(bancasDocumentos), // Relação através da tabela de junção
}))

export const invitesRelations = relations(invites, ({ one }) => ({
  usuarioConvidado: one(Users, {
    fields: [invites.userId],
    references: [Users.id],
  }),
  banca: one(Bancas, {
    fields: [invites.bancaId],
    references: [Bancas.id],
  }),
}))

export const resetPasswordsRelations = relations(resetPasswords, ({ one }) => ({
  usuario: one(Users, {
    fields: [resetPasswords.userId],
    references: [Users.id],
  }),
}))

export const teacherInvitationsRelations = relations(teacherInvitations, ({ one }) => ({
  invitedBy: one(Users, {
    fields: [teacherInvitations.invitedBy],
    references: [Users.id],
  }),
  user: one(Users, {
    fields: [teacherInvitations.userId],
    references: [Users.id],
  }),
}))

export const sessionsRelations = relations(sessions, ({ one }) => ({
  usuario: one(Users, {
    fields: [sessions.userId],
    references: [Users.id],
  }),
}))

// Relações para a tabela de junção usuario_banca
export const usuariosBancasRelations = relations(usuariosBancas, ({ one }) => ({
  usuario: one(Users, {
    fields: [usuariosBancas.usuarioId],
    references: [Users.id],
  }),
  banca: one(Bancas, {
    fields: [usuariosBancas.bancaId],
    references: [Bancas.id],
  }),
}))

// Relações para a tabela de junção banca_documento
export const bancasDocumentosRelations = relations(bancasDocumentos, ({ one }) => ({
  banca: one(Bancas, {
    fields: [bancasDocumentos.bancaId],
    references: [Bancas.id],
  }),
  documento: one(documentos, {
    fields: [bancasDocumentos.documentoId],
    references: [documentos.id],
  }),
}))

// Relações para feedback submissions
export const feedbackSubmissionsRelations = relations(feedbackSubmissions, ({ one }) => ({
  user: one(Users, {
    fields: [feedbackSubmissions.userId],
    references: [Users.id],
  }),
}))

// Relações para feature requests
export const featureRequestsRelations = relations(featureRequests, ({ one, many }) => ({
  user: one(Users, {
    fields: [featureRequests.userId],
    references: [Users.id],
  }),
  votes: many(featureRequestVotes),
}))

// Relações para feature request votes
export const featureRequestVotesRelations = relations(featureRequestVotes, ({ one }) => ({
  user: one(Users, {
    fields: [featureRequestVotes.userId],
    references: [Users.id],
  }),
  featureRequest: one(featureRequests, {
    fields: [featureRequestVotes.featureRequestId],
    references: [featureRequests.id],
  }),
}))
