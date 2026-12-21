import type { ReactNode } from "react"
import { Field, FieldDescription, FieldError, FieldLabel, FieldLegend } from "@/shared/ui/field"
import { Input } from "@/shared/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/select"
import { valorBooleanoSelect } from "@/shared/lib/helpers"
import type { CandidatoMestradoComRelacoes } from "@tcc/server"
import type { CandidatoMestradoNota } from "@/features/candidates/shared/schema/candidate.schema"
import {
  Controller,
  type Control,
  type FieldErrors,
  type UseFormHandleSubmit,
  type UseFormRegister,
} from "react-hook-form"
import {
  A1a2a3a4Field,
  AuditorField,
  AvaliadorField,
  B1b2b3b4Field,
  EnadeField,
  GruField,
  HomologaField,
  IsencaoAprovadaField,
} from "@/features/candidates/shared/components/forms/fields"
import { PediuIsencaoField } from "@/features/candidates/shared/components/forms/fields/pediu-isencao"
import { EspeciaisField } from "@/features/candidates/shared/components/forms/fields/especiais"

interface FormsAvaliacaoMestradoProps {
  handleSubmit: UseFormHandleSubmit<any>
  register: UseFormRegister<any>
  control: Control<CandidatoMestradoNota>
  errors: FieldErrors<any>
  somenteLeitura: boolean
  acoes: ReactNode
  nota: number
  isAdmin: boolean
  teachersData: any[]
  isTeachersLoading: boolean
  candidato: CandidatoMestradoComRelacoes
  onSubmit: (data: any) => Promise<void>
  RGRAD: number
  RPQ_GRAD: number
}

export const msg = (e: FieldErrors<any>[string]) =>
  typeof e?.message === "string" ? e.message : undefined

export default function FormsAvaliacaoMestrado({
  handleSubmit,
  register,
  control,
  errors,
  somenteLeitura,
  acoes,
  nota,
  isAdmin,
  teachersData,
  isTeachersLoading,
  candidato,
  onSubmit,
  RGRAD,
  RPQ_GRAD,
}: FormsAvaliacaoMestradoProps) {
  return (
    <form className="container mx-auto flex flex-col gap-y-3" onSubmit={handleSubmit(onSubmit)}>
      {somenteLeitura && (
        <p className="rounded-md bg-blue-50 px-3 py-2 text-sm text-blue-800">
          Você é o auditor deste candidato: confira a avaliação e confirme a auditoria no final da
          página. Os campos ficam somente leitura.
        </p>
      )}
      <fieldset disabled={somenteLeitura} className="contents">
      <FieldLegend className="font-bold text-muted-foreground">Avaliadores</FieldLegend>
      <div className="grid w-full grid-cols-1 gap-4 px-2 md:grid-cols-3">
        {/* Avaliador */}

        <AvaliadorField
          candidato={candidato}
          control={control}
          isAdmin={isAdmin}
          teachersData={teachersData}
          isTeachersLoading={isTeachersLoading}
          errors={errors}
        />
        {/* Auditor */}
        <AuditorField
          candidato={candidato}
          control={control}
          isAdmin={isAdmin}
          teachersData={teachersData}
          isTeachersLoading={isTeachersLoading}
          errors={errors}
        />
      </div>

      <div className="mt-4 grid w-full grid-cols-1 gap-4 px-2 md:grid-cols-3">
        <Field className="flex flex-col gap-4">
          <FieldLabel htmlFor="cidadeResidencia" className="font-bold text-muted-foreground">
            Cidade de Residência
          </FieldLabel>
          <Input
            {...register("cidadeResidencia")}
            className="w-full max-w-[400px] rounded-[8px] border border-gray-800 p-2"
            type="text"
            id="cidadeResidencia"
          />
          <FieldError>{msg(errors.cidadeResidencia)}</FieldError>
        </Field>
        <PediuIsencaoField control={control} errors={errors} candidato={candidato} />
        <IsencaoAprovadaField control={control} errors={errors} candidato={candidato} />
        <GruField control={control} errors={errors} candidato={candidato} />
        <HomologaField control={control} errors={errors} candidato={candidato} />
        <EspeciaisField control={control} errors={errors} />
        {/* Cotas */}
        <Controller
          control={control}
          name="cotas"
          render={({ field }) => (
            <Field className="flex flex-col gap-4">
              <FieldLabel htmlFor="cotas" className="font-bold text-muted-foreground">
                Cotas (Negros)
              </FieldLabel>
              <Select
                key={valorBooleanoSelect(field.value)}
                onValueChange={(v) => field.onChange(v === "sim" ? true : false)}
                value={valorBooleanoSelect(field.value)}
              >
                <SelectTrigger className="w-full max-w-[400px]" id="cotas">
                  <SelectValue placeholder="Cotas (Negros)?" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="sim">SIM</SelectItem>
                    <SelectItem value="nao">NÃO</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
              <FieldError>{msg(errors.cotas)}</FieldError>
            </Field>
          )}
        />

        {/* SUPRA */}
        <Controller
          control={control}
          name="supra"
          render={({ field }) => (
            <Field className="flex flex-col gap-4">
              <FieldLabel htmlFor="supra" className="font-bold text-muted-foreground">
                SUPRA
              </FieldLabel>
              <Select
                key={valorBooleanoSelect(field.value)}
                onValueChange={(v) => field.onChange(v === "sim" ? true : false)}
                value={valorBooleanoSelect(field.value)}
              >
                <SelectTrigger className="w-full max-w-[400px]" id="supra">
                  <SelectValue placeholder="SUPRA?" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="sim">SIM</SelectItem>
                    <SelectItem value="nao">NÃO</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
              <FieldError>{msg(errors.supra)}</FieldError>
            </Field>
          )}
        />
      </div>
      <FieldLegend className="font-bold text-muted-foreground">Graduação</FieldLegend>
      <div className="grid w-full grid-cols-1 gap-4 px-2 md:grid-cols-3">
        <Field className="flex flex-col gap-4">
          <FieldLabel htmlFor="universidade" className="font-bold text-muted-foreground">
            Universidade
          </FieldLabel>
          <Input
            {...register("universidade")}
            className="w-full max-w-[400px] rounded-[8px] border border-gray-800 p-2"
            type="text"
            id="universidade"
          />
          <FieldError>{msg(errors.universidade)}</FieldError>
        </Field>

        <Field className="flex flex-col gap-4">
          <FieldLabel htmlFor="cursoGrad" className="font-bold text-muted-foreground">
            Curso
          </FieldLabel>
          <Input
            {...register("cursoGrad")}
            className="w-full max-w-[400px] rounded-[8px] border border-gray-800 p-2"
            type="text"
            id="cursoGrad"
          />
          <FieldError>{msg(errors.cursoGrad)}</FieldError>
        </Field>

        <Field className="flex flex-col gap-4">
          <FieldLabel htmlFor="cidadeGrad" className="font-bold text-muted-foreground">
            Cidade da Graduação
          </FieldLabel>
          <Input
            {...register("cidadeGrad")}
            className="w-full max-w-[400px] rounded-[8px] border border-gray-800 p-2"
            type="text"
            id="cidadeGrad"
          />
          <FieldError>{msg(errors.cidadeGrad)}</FieldError>
        </Field>
      </div>
      <FieldLegend className="font-bold">Notas da Etapa I</FieldLegend>
      <div className="grid w-full grid-cols-1 gap-4 px-2 md:grid-cols-3">
        {/* GRAD */}
        <Field className="flex flex-col gap-4">
          <div className="flex flex-row items-center justify-between gap-2">
            <FieldLabel htmlFor="grad" className="font-bold text-muted-foreground">
              GRAD
            </FieldLabel>
            <FieldDescription>
              {candidato.notas?.gradLink ? (
                <a href={candidato.notas?.gradLink} target="_blank" rel="noopener noreferrer">
                  Ver histórico.
                </a>
              ) : (
                <span className="text-sm text-muted-foreground">Histórico não disponível</span>
              )}
            </FieldDescription>
          </div>
          <Input
            {...register("grad", { valueAsNumber: true })}
            className="w-full max-w-[400px] rounded-[8px] border border-gray-800 p-2"
            type="number"
            step="0.01"
            id="grad"
          />
          <FieldError>{msg(errors.grad)}</FieldError>
        </Field>

        {/* AREA 
          <Field className="flex flex-col gap-4">
            <FieldLabel htmlFor="area" className="font-bold text-muted-foreground">
              AREA
            </FieldLabel>
            <Input
              {...register("area", { valueAsNumber: true })}
              className="w-full max-w-[400px] rounded-[8px] border border-gray-800 p-2"
              type="number"
              step="0.01"
              id="area"
            />
            <FieldError>{msg(errors.area)}</FieldError>
          </Field>
              */}
        {/* AREA */}
        <Controller
          control={control}
          name="area"
          render={({ field }) => {
            const areaValue =
              typeof field.value === "number" &&
              Number.isFinite(field.value) &&
              field.value >= 0 &&
              field.value <= 1
                ? String(field.value)
                : ""

            return (
              <Field className="flex flex-col gap-4">
                <div className="flex flex-row items-center justify-between gap-2">
                  <FieldLabel htmlFor="area" className="font-bold text-muted-foreground">
                    ÁREA
                  </FieldLabel>
                  <FieldDescription>
                    <a
                      href={candidato.notas?.gradLink ?? "#"}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Ver comprovante.
                    </a>
                  </FieldDescription>
                </div>

                <Select
                  key={areaValue || "empty"}
                  value={areaValue}
                  onValueChange={(value) => field.onChange(Number(value))}
                >
                  <SelectTrigger className="w-full max-w-[400px]" id="area">
                    <SelectValue placeholder={candidato.notas?.area ?? "0"} />
                  </SelectTrigger>

                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="0">0</SelectItem>
                      <SelectItem value="0.5">0.5</SelectItem>
                      <SelectItem value="0.6">0.6</SelectItem>
                      <SelectItem value="0.7">0.7</SelectItem>
                      <SelectItem value="0.85">0.85</SelectItem>
                      <SelectItem value="0.9">0.9</SelectItem>
                      <SelectItem value="1">1</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
                <FieldError>{msg(errors.area)}</FieldError>
              </Field>
            )
          }}
        />

        <EnadeField control={control} errors={errors} candidato={candidato} />
        <div>
          <a
            href={candidato.notas?.a1a2a3a4Link ?? "#"}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-semibold text-blue-500 hover:text-[#70C8EA] hover:underline"
          >
            Clique aqui para ver as produções
          </a>
        </div>
        <div />
        <div />
        <A1a2a3a4Field register={register} />
        <B1b2b3b4Field register={register} />

        {/* IC/IT */}
        <Field className="flex flex-col gap-4">
          <FieldLabel htmlFor="icit" className="font-bold text-muted-foreground">
            IC/IT
          </FieldLabel>
          <Input
            {...register("icIt", { valueAsNumber: true })}
            className="w-full max-w-[400px] rounded-[8px] border border-gray-800 p-2"
            type="number"
            id="icit"
          />
          <FieldError>{msg(errors.icIt)}</FieldError>
        </Field>

        {/* POSCOMP */}
        <Field className="flex flex-col gap-4">
          <FieldLabel htmlFor="poscomp" className="font-bold text-muted-foreground">
            POSCOMP
          </FieldLabel>
          <Input
            {...register("poscomp", { valueAsNumber: true })}
            className="w-full max-w-[400px] rounded-[8px] border border-gray-800 p-2"
            type="number"
            id="poscomp"
          />
          <FieldError>{msg(errors.poscomp)}</FieldError>
        </Field>

        {/* DISCIPLINA PÓS CAPES 6+ */}
        <Field className="flex flex-col gap-4">
          <FieldLabel htmlFor="posCapes" className="font-bold text-muted-foreground">
            DISCIPLINA PÓS CAPES 6+
          </FieldLabel>
          <Input
            {...register("disciplinaPosCapes6Mais", { valueAsNumber: true })}
            className="w-full max-w-[400px] rounded-[8px] border border-gray-800 p-2"
            type="number"
            id="posCapes"
          />
          <FieldError>{msg(errors.disciplinaPosCapes6Mais)}</FieldError>
        </Field>

        {/* DISCIPLINA PÓS CAPES 3 a 5 */}
        <Field className="flex flex-col gap-4">
          <FieldLabel htmlFor="posCapes3a5" className="font-bold text-muted-foreground">
            DISCIPLINA PÓS CAPES 3 a 5
          </FieldLabel>
          <Input
            {...register("disciplinaPosCapes3a5", { valueAsNumber: true })}
            className="w-full max-w-[400px] rounded-[8px] border border-gray-800 p-2"
            type="number"
            id="posCapes3a5"
          />
          <FieldError>{msg(errors.disciplinaPosCapes3a5)}</FieldError>
        </Field>
      </div>

      <FieldLegend className="font-bold">Notas da Etapa II</FieldLegend>
      {/* Nota etapa II */}
      <Field className="flex flex-col gap-4">
        <FieldLabel htmlFor="notaEtapaII" className="font-bold text-muted-foreground">
          Nota etapa II
        </FieldLabel>
        <Input
          {...register("notaEtapaII", { valueAsNumber: true })}
          className="w-full max-w-[400px] rounded-[8px] border border-gray-800 p-2"
          type="number"
          id="notaEtapaII"
        />
        <FieldError>{msg(errors.notaEtapaII)}</FieldError>
      </Field>

      </fieldset>
      <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
        {/* Prévia Nota */}
        <Field className="flex flex-col gap-4">
          <FieldDescription className="text-sm text-muted-foreground">
            RGRAD: {RGRAD.toFixed(2)} | RPQ_GRAD: {RPQ_GRAD.toFixed(2)}
          </FieldDescription>
          <FieldLabel
            htmlFor=" notaFinal"
            className="text-lg font-bold text-muted-foreground"
          >{`NOTA FINAL (PRÉVIA): ${nota.toFixed(2)}`}</FieldLabel>
        </Field>

        {acoes}
      </div>
      <hr className="my-4" />
      <FieldDescription className="text-sm text-muted-foreground">
        A nota final é calculada automaticamente com base nas notas informadas. Antes de salvar,
        revise todos os valores. Para aprovação, o candidato deve obter nota mínima de 6,0 na
        primeira etapa, 8,0 na segunda etapa e nota final igual ou superior a 7,0.
      </FieldDescription>
    </form>
  )
}
