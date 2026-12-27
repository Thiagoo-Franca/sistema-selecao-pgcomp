import { useNavigate, useParams } from "react-router"
import type { Route } from "./+types/doutorado.$id"
import { useEffect, useState } from "react"
import { useUser } from "@/features/auth"
import {
  useCandidatoDoutoradoById,
  useDeleteCandidatoDoutorado,
  useUpdateCandidatoDoutorado,
  useUpdateCandidatoDoutoradoNotaEtapaI,
  useUpdateCandidatoDoutoradoNotaEtapaII,
  useConfirmarAuditoriaDoutorado,
} from "../hooks"
import { useTeachersSimplified } from "@/features/users/hooks"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import type { TeacherOption } from "@/shared/ui/teacher-combox"
import type { CandidatoDoutoradoComRelacoes } from "@tcc/server"
import {
  CandidatoDoutoradoNotaSchema,
  type CandidatoDoutoradoNota,
} from "../../shared/schema/candidate.schema"
import type { TeacherData } from "../../mestrado/pages/mestrado.$id"
import { normalizeGru, normalizeIsencao, paraBooleano } from "@/shared/lib/helpers"
import { calcularDoutoradoNota, paraNumeroSeguro } from "@tcc/shared"
import { toast } from "sonner"
import { AcoesAvaliacao } from "@/features/candidates/shared/components/avaliacao/acoes-avaliacao"
import {
  acoesDisponiveis,
  mensagemResultado,
} from "@/features/candidates/shared/lib/fluxo-avaliacao"
import Loading from "@/shared/components/layout/loading"
import CandidateNotFound from "@/shared/components/layout/candidate-not-found"
import CandidateActions from "../../shared/components/avaliacao/candidate-actions"
import CandidateInfo from "../../shared/components/avaliacao/candidate-info"
import FormsAvaliacaoDoutorado from "../components/forms"

export const meta: Route.MetaFunction = () => [
  { title: "SISSEL - Candidato de doutorado", description: "Página do candidato de doutorado" },
]

export default function CandidatoDoutoradoPage() {
  const { id } = useParams<{ id: string | undefined }>()
  const [nota, setNota] = useState(0)
  const [RPQ_MSC, setRPQ_MSC] = useState(0)
  const [RPG, setRPG] = useState(0)

  const userQuery = useUser()
  const candidatoQuery = useCandidatoDoutoradoById(id ?? "")
  const deleteCandidatoMutation = useDeleteCandidatoDoutorado(id ?? "")
  const teachers = useTeachersSimplified()
  const updateCandidatoMutation = useUpdateCandidatoDoutorado()
  const updateNotaEtapaIMutation = useUpdateCandidatoDoutoradoNotaEtapaI()
  const updateNotaEtapaIIMutation = useUpdateCandidatoDoutoradoNotaEtapaII()
  const confirmarAuditoriaMutation = useConfirmarAuditoriaDoutorado()

  const navigate = useNavigate()

  const form = useForm<CandidatoDoutoradoNota>({
    resolver: zodResolver(CandidatoDoutoradoNotaSchema),
  })

  const {
    register,
    handleSubmit,
    control,
    watch,
    reset,
    formState: { errors, isSubmitting, dirtyFields },
  } = form

  const user = userQuery.data
  const candidato: CandidatoDoutoradoComRelacoes | null | undefined = candidatoQuery.data

  const isLoading = candidatoQuery.isLoading || userQuery.isLoading
  const isAdmin = user?.role === "ADMIN"
  const isTeachersLoading = teachers.isLoading || teachers.isFetching

  const teachersData: TeacherOption[] =
    (teachers.data as unknown as TeacherData[] | undefined)?.map((t) => ({
      id: t.id,
      nome: t.nome ?? t.name ?? "",
    })) ?? []

  useEffect(() => {
    if (!user && !userQuery.isLoading) {
      navigate("/")
    }
  }, [user, userQuery.isLoading, navigate])

  useEffect(() => {
    if (!!candidato) {
      document.title = `SISSEL |  Avaliação - ${candidato.nome}`
    }
  }, [candidato])

  useEffect(() => {
    if (candidato) {
      reset({
        auditorId: candidato.auditorId ?? undefined,
        avaliadorId: candidato.avaliadorId ?? undefined,
        areaPgcomp: candidato.areaPgcomp ?? undefined,
        solicitouIsencaoTaxaInscricao: candidato.solicitouIsencaoTaxaInscricao ?? undefined,
        isencaoAprovada: normalizeIsencao(candidato.isencaoAprovada),
        gru: normalizeGru(candidato.gru),
        homologa:
          candidato.homologa === true ? true : candidato.homologa === false ? false : undefined,
        especiais: paraBooleano(candidato.especiais),
        cotas: paraBooleano(candidato.cotas),
        supra: paraBooleano(candidato.supra),
        nomeUniversidadeMestrado: candidato.nomeUniversidadeMestrado ?? undefined,
        nomeCursoMestrado: candidato.nomeCursoMestrado ?? undefined,
        cidadeMestrado: candidato.cidadeMestrado ?? undefined,
        orientadorMestrado: candidato.orientadorMestrado ?? undefined,
        primeiraOpcaoOrientador: candidato.primeiraOpcaoOrientador ?? undefined,
        segundaOpcaoOrientador: candidato.segundaOpcaoOrientador ?? undefined,
        terceiraOpcaoOrientador: candidato.terceiraOpcaoOrientador ?? undefined,
        msc: candidato.notas?.msc ? Number(candidato.notas?.msc) : 0,
        areaFormacaoGraduacao: candidato.notas?.areaFormacaoGraduacao ?? undefined,
        fatorAreaFormacaoGraduacao: Number(
          candidato.notas?.fatorAreaFormacaoGraduacao ?? 0
        ),
        conceitoCapesMestrado: Number(candidato.notas?.conceitoCapesMestrado ?? 0),
        a1a2a3a4: candidato.notas?.a1a2a3a4 ? Number(candidato.notas?.a1a2a3a4) : 0,
        b1b2b3b4: candidato.notas?.b1b2b3b4 ? Number(candidato.notas?.b1b2b3b4) : 0,
        notaAnteprojeto: candidato.notas?.notaAnteprojeto
          ? Number(candidato.notas?.notaAnteprojeto)
          : 0,
      })
    }
  }, [candidato, reset])

  const camposNota = useWatch({
    control,
    name: [
      "msc",
      "fatorAreaFormacaoGraduacao",
      "a1a2a3a4",
      "b1b2b3b4",
      "conceitoCapesMestrado",
      "notaAnteprojeto",
    ],
  })

  useEffect(() => {
    const [
      msc,
      fatorAreaFormacaoGraduacao,
      a1a2a3a4,
      b1b2b3b4,
      conceitoCapesMestrado,
      notaAnteprojeto,
    ] = camposNota

    const resultado = calcularDoutoradoNota({
      msc: paraNumeroSeguro(msc),
      fatorAreaFormacaoGraduacao: paraNumeroSeguro(fatorAreaFormacaoGraduacao),
      a1a2a3a4: paraNumeroSeguro(a1a2a3a4),
      b1b2b3b4: paraNumeroSeguro(b1b2b3b4),
      conceitoCapesMestrado: paraNumeroSeguro(conceitoCapesMestrado),
      notaAnteprojeto: paraNumeroSeguro(notaAnteprojeto),
    })

    setNota(resultado.pontuacao)
    setRPQ_MSC(resultado.RPQ_MSC)
    setRPG(resultado.RPG)
  }, [camposNota])

  async function onSubmit(dados: CandidatoDoutoradoNota) {
    if (!id) return

    try {
      const etapaIKeys = [
        "msc",
        "areaFormacaoGraduacao",
        "fatorAreaFormacaoGraduacao",
        "conceitoCapesMestrado",
        "a1a2a3a4",
        "b1b2b3b4",
      ]
      const dirtyKeys = Object.keys(dirtyFields)
      const etapaIAlterada = etapaIKeys.some((key) => !!dirtyFields[key as keyof typeof dirtyFields])
      const etapaIIAlterada = !!dirtyFields.notaAnteprojeto
      const dadosAlterados = dirtyKeys.some(
        (key) => key !== "notaAnteprojeto" && !etapaIKeys.includes(key),
      )

      if (dadosAlterados) {
        await updateCandidatoMutation.mutateAsync({
          id,
          body: {
            areaPgcomp: dados.areaPgcomp ?? undefined,
            avaliadorId: dados.avaliadorId || undefined,
            auditorId: dados.auditorId || undefined,
            solicitouIsencaoTaxaInscricao: dados.solicitouIsencaoTaxaInscricao ?? undefined,
            isencaoAprovada: dados.isencaoAprovada ?? undefined,
            gru: dados.gru || undefined,
            homologa: dados.homologa ?? undefined,
            orientadorMestrado: dados.orientadorMestrado ?? undefined,
            primeiraOpcaoOrientador: dados.primeiraOpcaoOrientador ?? undefined,
            segundaOpcaoOrientador: dados.segundaOpcaoOrientador ?? undefined,
            terceiraOpcaoOrientador: dados.terceiraOpcaoOrientador ?? undefined,
            cidadeMestrado: dados.cidadeMestrado ?? undefined,
            nomeUniversidadeMestrado: dados.nomeUniversidadeMestrado ?? undefined,
            nomeCursoMestrado: dados.nomeCursoMestrado ?? undefined,
            especiais: dados.especiais ?? undefined,
            cotas: dados.cotas ?? undefined,
            supra: dados.supra ?? undefined,
          },
        })
      }

      let resultadoEtapaI:
        | { etapa: "I" | "II"; aprovado: boolean | null; nota: number }
        | undefined

      if (etapaIAlterada) {
        const etapaI = (await updateNotaEtapaIMutation.mutateAsync({
          id,
          body: {
            msc: dados.msc ?? 0,
            areaFormacaoGraduacao: dados.areaFormacaoGraduacao ?? null,
            fatorAreaFormacaoGraduacao: dados.fatorAreaFormacaoGraduacao ?? 0,
            a1a2a3a4: dados.a1a2a3a4 ?? 0,
            b1b2b3b4: dados.b1b2b3b4 ?? 0,
            conceitoCapesMestrado: dados.conceitoCapesMestrado ?? 0,
          },
        })) as { resultado: { etapa: "I" | "II"; aprovado: boolean | null; nota: number } }
        resultadoEtapaI = etapaI.resultado
        if (etapaI.resultado.aprovado === false) {
          toast.error(mensagemResultado(etapaI.resultado))
          navigate("/dashboard")
          return
        }
      }

      if (etapaIIAlterada && typeof dados.notaAnteprojeto === "number" && !Number.isNaN(dados.notaAnteprojeto)) {
        const etapaII = (await updateNotaEtapaIIMutation.mutateAsync({
          id,
          body: { notaAnteprojeto: dados.notaAnteprojeto },
        })) as { resultado: { etapa: "I" | "II"; aprovado: boolean | null; nota: number } }
        toast.success(mensagemResultado(etapaII.resultado))
      } else if (resultadoEtapaI) {
        toast.success(mensagemResultado(resultadoEtapaI))
      } else if (dadosAlterados) {
        toast.success("Dados do candidato atualizados com sucesso")
      }
      navigate("/dashboard")
    } catch (error) {
      toast.error("Não foi possível salvar a avaliação.", {
        description: error instanceof Error ? error.message : undefined,
      })
    }
  }

  async function onConfirmarAuditoria() {
    if (!id) return

    try {
      await confirmarAuditoriaMutation.mutateAsync(id)
      toast.success("Auditoria confirmada")
      navigate("/dashboard")
    } catch (error) {
      const mensagem = error instanceof Error ? error.message : "Erro ao confirmar a auditoria"
      toast.error(`${mensagem}. Tente novamente.`)
    }
  }
  if (isLoading) {
    return <Loading />
  }

  if (!candidato) {
    return <CandidateNotFound />
  }

  const acoes = acoesDisponiveis(user, candidato)

  return (
    <>
      <CandidateActions isAdmin={isAdmin} deleteCandidatoMutation={deleteCandidatoMutation} />
      <CandidateInfo candidato={candidato} />
      <FormsAvaliacaoDoutorado
        handleSubmit={handleSubmit}
        register={register}
        control={control}
        errors={errors}
        somenteLeitura={acoes.somenteLeitura}
        acoes={
          <AcoesAvaliacao
            podeAvaliar={acoes.podeAvaliar}
            podeAuditar={acoes.podeAuditar}
            motivoAuditoriaBloqueada={acoes.motivoAuditoriaBloqueada}
            avaliado={candidato.notas?.avaliado ?? false}
            auditado={candidato.notas?.auditado ?? false}
            isSalvando={isSubmitting}
            isConfirmando={confirmarAuditoriaMutation.isPending}
            onConfirmarAuditoria={onConfirmarAuditoria}
          />
        }
        RPG={RPG}
        RPQ_MSC={RPQ_MSC}
        nota={nota}
        isAdmin={isAdmin}
        teachersData={teachersData}
        isTeachersLoading={isTeachersLoading}
        candidato={candidato}
        onSubmit={onSubmit}
      />
    </>
  )
}
