// Aluno regular passa pela seleção completa; aluno especial ainda tem formato a definir com a coordenação.
export const TIPO_ALUNO = ["regular", "especial"] as const;

export type TipoAluno = (typeof TIPO_ALUNO)[number];
