import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router"

import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"

import {
  CandidatoMestradoNotaSchema,
  type CandidatoMestradoNota,
} from "@/features/candidates/shared/schema/candidate.schema"
import type { CandidatoMestradoComRelacoes } from "@tcc/server"
import { calcularMestradoNota, paraNumeroSeguro } from "@tcc/shared"

import Loading from "@/shared/components/layout/loading"
import CandidateNotFound from "@/shared/components/layout/candidate-not-found"
import {
  normalizeGru,
  normalizeIsencao,
  paraBooleano,
  valorIsencaoSelect,
  valorSimNaoSelect,
} from "@/shared/lib/helpers"
import FormsAvaliacaoMestrado from "@/features/candidates/mestrado/components/forms"
import CandidateInfo from "@/features/candidates/shared/components/avaliacao/candidate-info"
import CandidateActions from "@/features/candidates/shared/components/avaliacao/candidate-actions"
import { useUser } from "@/features/auth/hooks/auth.queries"
import {
  useCandidatoMestradoById,
  useDeleteCandidatoMestrado,
  useUpdateCandidatoMestrado,
  useUpdateCandidatoMestradoNotaEtapaI,
  useUpdateCandidatoMestradoNotaEtapaII,
  useConfirmarAuditoriaMestrado,
} from "@/features/candidates/mestrado/hooks"
import { useTeachersSimplified } from "@/features/users/hooks"
import { toast } from "sonner"
import { AcoesAvaliacao } from "@/features/candidates/shared/components/avaliacao/acoes-avaliacao"
import {
  acoesDisponiveis,
  mensagemResultado,
} from "@/features/candidates/shared/lib/fluxo-avaliacao"
import type { Route } from "./+types/mestrado.$id"

export type TeacherOption = { id: string; nome: string }
export type TeacherData = { id: string; nome?: string | null; name?: string | null }

export const meta: Route.MetaFunction = () => [
  { title: `SISSEL - Avaliação candidato Mestrado` },
  { description: "Página de avaliação do candidato de mestrado" },
]

export default function AvaliacaoCandidatoMestradoPage() {
  const { id } = useParams<{ id: string | undefined }>()
  const [nota, setNota] = useState(0)
  const [RGRAD, setRGRAD] = useState(0)
  const [RPQ_GRAD, setRPQ_GRAD] = useState(0)

  const userQuery = useUser()
  const candidatoQuery = useCandidatoMestradoById(id ?? "")
  const deleteCandidatoMutation = useDeleteCandidatoMestrado(id ?? "")
  const teachers = useTeachersSimplified()
  const updateCandidatoMutation = useUpdateCandidatoMestrado()
  const updateNotaEtapaIMutation = useUpdateCandidatoMestradoNotaEtapaI()
  const updateNotaEtapaIIMutation = useUpdateCandidatoMestradoNotaEtapaII()
  const confirmarAuditoriaMutation = useConfirmarAuditoriaMestrado()

  const navigate = useNavigate()

  const form = useForm<CandidatoMestradoNota>({
    resolver: zodResolver(CandidatoMestradoNotaSchema),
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
  const candidato: CandidatoMestradoComRelacoes | null | undefined = candidatoQuery.data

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
        avaliadorId: candidato.avaliadorId ?? undefined,
        auditorId: candidato.auditorId ?? undefined,
        cidadeResidencia: candidato.cidadeResidencia ?? undefined,
        solicitouIsencaoTaxaInscricao: candidato.solicitouIsencaoTaxaInscricao ?? undefined,
        isencaoAprovada: normalizeIsencao(candidato.isencaoAprovada),
        gru: normalizeGru(candidato.gru),
        homologa:
          candidato.homologa === true ? true : candidato.homologa === false ? false : undefined,
        especiais: paraBooleano(candidato.especiais),
        cotas: paraBooleano(candidato.cotas),
        supra: paraBooleano(candidato.supra),
        universidade: candidato.universidade ?? undefined,
        cursoGrad: candidato.curso ?? undefined,
        cidadeGrad: candidato.cidadeGraduacao ?? undefined,
        grad: candidato.notas?.grad ? Number(candidato.notas?.grad) : 0,
        area: candidato.notas?.area ? Number(candidato.notas?.area) : 0,
        enade: Number(candidato.notas?.enade ?? 0),
        a1a2a3a4: candidato.notas?.a1a2a3a4 ? Number(candidato.notas?.a1a2a3a4) : 0,
        b1b2b3b4: candidato.notas?.b1b2b3b4 ? Number(candidato.notas?.b1b2b3b4) : 0,
        icIt: candidato.notas?.icIt ? Number(candidato.notas?.icIt) : 0,
        poscomp: candidato.notas?.poscomp ? Number(candidato.notas?.poscomp) : 0,
        disciplinaPosCapes6Mais: candidato.notas?.disciplinaPosCapes6Mais
          ? Number(candidato.notas?.disciplinaPosCapes6Mais)
          : 0,
        disciplinaPosCapes3a5: candidato.notas?.disciplinaPosCapes3a5
          ? Number(candidato.notas?.disciplinaPosCapes3a5)
          : 0,
        notaEtapaII: candidato.notas?.notaEtapaII ?? undefined,
      })
    }
  }, [candidato, reset])

  const camposNota = useWatch({
    control,
    name: [
      "grad",
      "area",
      "enade",
      "a1a2a3a4",
      "b1b2b3b4",
      "icIt",
      "poscomp",
      "disciplinaPosCapes6Mais",
      "disciplinaPosCapes3a5",
      "notaEtapaII",
    ],
  })

  useEffect(() => {
    const [
      grad,
      area,
      enade,
      a1a2a3a4,
      b1b2b3b4,
      icIt,
      poscomp,
      disciplinaPosCapes6Mais,
      disciplinaPosCapes3a5,
      notaEtapaII,
    ] = camposNota

    const resultado = calcularMestradoNota({
      grad: paraNumeroSeguro(grad),
      area: paraNumeroSeguro(area),
      enade: paraNumeroSeguro(enade),
      a1a2a3a4: paraNumeroSeguro(a1a2a3a4),
      b1b2b3b4: paraNumeroSeguro(b1b2b3b4),
      icIt: paraNumeroSeguro(icIt),
      poscomp: paraNumeroSeguro(poscomp),
      disciplinaPosCapes6Mais: paraNumeroSeguro(disciplinaPosCapes6Mais),
      disciplinaPosCapes3a5: paraNumeroSeguro(disciplinaPosCapes3a5),
      notaEtapaII: paraNumeroSeguro(notaEtapaII),
    })

    setNota(resultado.pontuacao)
    setRGRAD(resultado.RGRAD)
    setRPQ_GRAD(resultado.RPQ_GRAD)
  }, [camposNota])

  async function onSubmit(dados: CandidatoMestradoNota) {
    if (!id) return

    try {
      const etapaIKeys = [
        "grad",
        "area",
        "enade",
        "a1a2a3a4",
        "b1b2b3b4",
        "icIt",
        "poscomp",
        "disciplinaPosCapes6Mais",
        "disciplinaPosCapes3a5",
      ]
      const dirtyKeys = Object.keys(dirtyFields)
      const etapaIAlterada = etapaIKeys.some((key) => !!dirtyFields[key as keyof typeof dirtyFields])
      const etapaIIAlterada = !!dirtyFields.notaEtapaII
      const dadosAlterados = dirtyKeys.some(
        (key) => key !== "notaEtapaII" && !etapaIKeys.includes(key),
      )

      if (dadosAlterados) {
        await updateCandidatoMutation.mutateAsync({
          id,
          body: {
            avaliadorId: dados.avaliadorId || undefined,
            auditorId: dados.auditorId || undefined,
            solicitouIsencaoTaxaInscricao: dados.solicitouIsencaoTaxaInscricao ?? undefined,
            isencaoAprovada: dados.isencaoAprovada ?? undefined,
            gru: dados.gru || undefined,
            homologa: dados.homologa ?? undefined,
            cidadeGraduacao: dados.cidadeGrad ?? undefined,
            universidade: dados.universidade ?? undefined,
            curso: dados.cursoGrad ?? undefined,
            especiais: dados.especiais ?? undefined,
            cidadeResidencia: dados.cidadeResidencia ?? undefined,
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
            grad: dados.grad ?? 0,
            area: dados.area ?? 0,
            enade: dados.enade ?? 0,
            a1a2a3a4: dados.a1a2a3a4 ?? 0,
            b1b2b3b4: dados.b1b2b3b4 ?? 0,
            icIt: dados.icIt ?? 0,
            poscomp: dados.poscomp ?? 0,
            disciplinaPosCapes6Mais: dados.disciplinaPosCapes6Mais ?? 0,
            disciplinaPosCapes3a5: dados.disciplinaPosCapes3a5 ?? 0,
          },
        })) as { resultado: { etapa: "I" | "II"; aprovado: boolean | null; nota: number } }
        resultadoEtapaI = etapaI.resultado

        if (etapaI.resultado.aprovado === false) {
          toast.error(mensagemResultado(etapaI.resultado))
          navigate("/dashboard")
          return
        }
      }

      if (etapaIIAlterada && typeof dados.notaEtapaII === "number" && !Number.isNaN(dados.notaEtapaII)) {
        const etapaII = (await updateNotaEtapaIIMutation.mutateAsync({
          id,
          body: { notaEtapaII: dados.notaEtapaII },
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
      <FormsAvaliacaoMestrado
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
        RGRAD={RGRAD}
        RPQ_GRAD={RPQ_GRAD}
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
