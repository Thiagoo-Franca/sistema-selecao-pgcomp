import { parseCandidatosDoutorado } from "./apps/web/app/features/candidates/shared/components/lib/parse-upload"

const linha = [
  "Avaliador", "", "14/10/2026 22:04", "12345", "11122233344", "Candidato", "c@example.com",
  "", "", "", "SIM", "CD", "Orientador do mestrado",
  "Orientador 1", "",
  "NAO", "SIM", "NAO",
  "UFBA", "Computação", "Salvador",
  '=HYPERLINK("http://historico"; "histórico")',
  "Ciência da Computação", "5",
  '=HYPERLINK("http://a1"; "a1")',
  '=HYPERLINK("http://b1"; "b1")',
  '=HYPERLINK("http://anteprojeto"; "anteprojeto")',
].join("\t")

const [c] = parseCandidatosDoutorado(linha + "\n")
const checks: [string, unknown, unknown][] = [
  ["dataInscricao", c.dataInscricao instanceof Date && c.dataInscricao.getHours() === 22, true],
  ["orientadorMestrado", c.orientadorMestrado, "Orientador do mestrado"],
  ["areaFormacaoGraduacao", c.notas.areaFormacaoGraduacao, "Ciência da Computação"],
  ["conceitoCapesMestrado", c.notas.conceitoCapesMestrado, 5],
  ["a1a2a3a4Link", c.notas.a1a2a3a4Link, "http://a1"],
  ["b1b2b3b4Link", c.notas.b1b2b3b4Link, "http://b1"],
  ["anteprojetoLink", c.notas.anteprojetoLink, "http://anteprojeto"],
  ["notaAnteprojeto ausente", "notaAnteprojeto" in c.notas, false],
  ["conceitoCapesMestradoLink ausente", "conceitoCapesMestradoLink" in c.notas, false],
]
let fail = 0
for (const [key, got, want] of checks) {
  const ok = got === want
  if (!ok) fail++
  console.log(ok ? "OK " : "FAIL", key, "=", got, ok ? "" : `(esperado ${want})`)
}
process.exit(fail ? 1 : 0)
