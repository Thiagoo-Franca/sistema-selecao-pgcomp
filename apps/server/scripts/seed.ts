import 'dotenv/config'

import { CandidatoDoutorado, CandidatoMestrado, Users, db } from '../src/database'

async function seed() {
  await db.transaction(async (tx) => {
    await tx
      .insert(Users)
      .values([
        {
          passwordHash: 'hashed-password',
          email: 'admin@ufba.br',
          nome: 'Administrador',
          school: 'Instituto de Computa��o',
          matricula: 'ADMIN-001',
          academicTitle: 'Doutorado',
          createdAt: new Date(),
          updatedAt: new Date(),
          role: 'ADMIN',
        },
        {
          passwordHash: 'hashed-password',
          email: 'professor@ufba.br',
          nome: 'Professor',
          school: 'Instituto de Computa��o',
          matricula: 'PROF-001',
          academicTitle: 'Doutorado',
          createdAt: new Date(),
          updatedAt: new Date(),
          role: 'TEACHER',
        },
      ])
      .onConflictDoNothing()

    await tx
      .insert(CandidatoMestrado)
      .values([
        {
          numeroInscricao: 'TEST-001',
          status: 'Inscricao Submetida',
          dataInscricao: new Date(),
          cpf: '12345678901',
          sexo: 'Masculino',
          nome: 'Jo�o Silva',
          estadoCivil: 'Solteiro',
          email: 'joao@example.com',
          dataNascimento: new Date('1995-01-15'),
          raca: 'Branco',
          nomeMae: 'Maria Silva',
          tipoEscolaEnsinoMedio: 'Publica',
          pais: 'Brasil',
          estado: 'Bahia',
          municipio: 'Salvador',
          rg: '1234567',
          orgaoExpedidor: 'SSP',
          estadoExpedicao: 'Bahia',
          dataExpedicao: new Date('2020-01-01'),
          tituloEleitor: '123456789',
          secaoEleitoral: '001',
          cep: '40000-000',
          logradouro: 'Rua Teste',
          bairro: 'Bairro Teste',
          estadoEndereco: 'Bahia',
          municipioEndereco: 'Salvador',
          telefoneCelular: '71999999999',
          linhaPesquisa: 'Intelig�ncia Artificial',
          comprovantePagTaxaInscricao: 'link.pdf',
          copiaCPF: 'link.pdf',
          copiaDocumentoIdentificacao: 'link.pdf',
          solicitouIsencaoTaxaInscricao: false,
          comprovacaoPesquisas: 'link.pdf',
          possuiNecessidadesEspeciais: false,
          vagasNegrosPardos: false,
          vagasSupranumerarias: false,
          copiaDiplomaGraduacao: 'link.pdf',
          historicoGraduacao: 'link.pdf',
          nomeUniversidadeGraduacao: 'UFBA',
          nomeCursoGraduacao: 'Ci�ncia da Computa��o',
          cidadeOndeRealizouGraduacao: 'Salvador',
          enadeDoCursoGraduacao: '2019',
          valorDoEnadeDoCursoGraduacao: '3.5',
          primeiraAreaPreferencia: 'ES - Engenharia de Software',
          cartaMotivacao: 'link.pdf',
        },
      ])
      .onConflictDoNothing()

    await tx
      .insert(CandidatoDoutorado)
      .values([
        {
          numeroInscricao: 'DOUT-2024-001',
          status: 'Inscricao Submetida',
          dataInscricao: new Date(),
          cpf: '99988877766',
          sexo: 'Masculino',
          nome: 'Ricardo Santos',
          estadoCivil: 'Casado',
          email: 'ricardo.santos@email.com',
          dataNascimento: new Date('1990-03-15'),
          raca: 'Branco',
          nomeMae: 'Helena Santos',
          tipoEscolaEnsinoMedio: 'Publica',
          pais: 'Brasil',
          estado: 'Bahia',
          municipio: 'Salvador',
          rg: '11223344',
          orgaoExpedidor: 'SSP',
          estadoExpedicao: 'BA',
          dataExpedicao: new Date('2010-01-10'),
          tituloEleitor: '999988887777',
          secaoEleitoral: '005',
          cep: '40000-001',
          logradouro: 'Rua B',
          bairro: 'Ondina',
          estadoEndereco: 'Bahia',
          municipioEndereco: 'Salvador',
          telefoneCelular: '71977776666',
          linhaPesquisa: 'Redes e Seguran�a',
          comprovantePagTaxaInscricao: 'pdf1.pdf',
          copiaCPF: 'pdf2.pdf',
          copiaDocumentoIdentificacao: 'pdf3.pdf',
          comprovacaoPesquisas: 'pdf4.pdf',
          numero: '100',
          historicoGraduacao: 'grad.pdf',
          copiaDiplomaMestrado: 'mestrado.pdf',
          historicoMestrado: 'hist_mest.pdf',
          nomeUniversidadeMestrado: 'UFPE',
          nomeCursoMestrado: 'Ci�ncia da Computa��o',
          anteprojetoTese: 'tese.pdf',
          primeiraOpcaoOrientador: 'Prof. Dr. Fulano',
          segundaOpcaoOrientador: 'Prof. Dr. Beltrano',
          terceiraOpcaoOrientador: 'Prof. Dr. Sicrano',
        },
      ])
      .onConflictDoNothing()
  })

  console.log('Seed conclu�do com usu�rios e candidatos.')
}

seed().catch((error) => {
  console.error('Erro ao popular o banco:', error)
  process.exit(1)
})
