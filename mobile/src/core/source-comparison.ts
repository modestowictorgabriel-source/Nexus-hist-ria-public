import type { SourceRecord } from "./research";

export type ComparisonCategory =
  | "factual_contradiction"
  | "interpretive_disagreement"
  | "chronology_difference"
  | "scope_or_definition"
  | "no_direct_conflict"
  | "uncertain";

export interface ComparisonPosition {
  summary: string;
  sourceIds: string[];
  excerpt?: string;
  locator?: string;
  context?: string;
}

export interface SourceComparison {
  id: string;
  subject: string;
  category: ComparisonCategory;
  positionA: ComparisonPosition;
  positionB: ComparisonPosition;
  reviewerNotes: string;
  createdAt: string;
}

export interface ComparisonReview {
  comparisonId: string;
  categoryLabel: string;
  warnings: string[];
  sourceCount: number;
  report: string[];
}

const labels: Record<ComparisonCategory, string> = {
  factual_contradiction: "Possível contradição factual",
  interpretive_disagreement: "Divergência de interpretação",
  chronology_difference: "Diferença de cronologia/datação",
  scope_or_definition: "Diferença de escopo ou definição",
  no_direct_conflict: "Sem conflito direto identificado",
  uncertain: "Natureza da divergência incerta",
};

export function comparisonCategoryLabel(category: ComparisonCategory): string {
  return labels[category];
}

/**
 * Reviews the documentation and structure of a researcher-entered comparison.
 * It does not decide whether either position is historically correct.
 */
export function reviewSourceComparison(
  comparison: SourceComparison,
  sources: SourceRecord[],
): ComparisonReview {
  const warnings: string[] = [];
  const knownIds = new Set(sources.map((source) => source.id));
  const referencedIds = [
    ...comparison.positionA.sourceIds,
    ...comparison.positionB.sourceIds,
  ];
  const uniqueIds = [...new Set(referencedIds)];

  if (!comparison.subject.trim()) warnings.push("O assunto comparado não foi delimitado.");
  if (!comparison.positionA.summary.trim() || !comparison.positionB.summary.trim()) {
    warnings.push("As duas posições precisam ser descritas separadamente.");
  }
  if (comparison.positionA.sourceIds.length === 0 || comparison.positionB.sourceIds.length === 0) {
    warnings.push("Uma ou ambas as posições não têm fontes vinculadas.");
  }
  if (!comparison.positionA.excerpt?.trim() || !comparison.positionB.excerpt?.trim()) {
    warnings.push("Falta transcrição curta ou passagem verificável de uma ou ambas as fontes.");
  }
  if (!comparison.positionA.locator?.trim() || !comparison.positionB.locator?.trim()) {
    warnings.push("Informe página, capítulo, inscrição, seção ou identificador do trecho.");
  }
  if (!comparison.positionA.context?.trim() || !comparison.positionB.context?.trim()) {
    warnings.push("O contexto de produção ou o contexto argumentativo está incompleto.");
  }
  if (!comparison.reviewerNotes.trim()) {
    warnings.push("Não há justificativa registrada para a classificação escolhida.");
  }

  if (sources.length > 0) {
    for (const id of uniqueIds) {
      if (!knownIds.has(id)) warnings.push(`A fonte vinculada "${id}" não está no cadastro fornecido para esta revisão.`);
    }
  } else if (uniqueIds.length > 0) {
    warnings.push("O cadastro de fontes não foi conectado a esta comparação; os IDs informados não puderam ser conferidos.");
  }

  const sourceById = new Map(sources.map((source) => [source.id, source]));
  const linkedSources = uniqueIds.map((id) => sourceById.get(id)).filter((item): item is SourceRecord => Boolean(item));
  if (linkedSources.some((source) => !source.provenanceNotes.trim())) {
    warnings.push("Ao menos uma fonte vinculada não tem procedência documentada.");
  }
  if (linkedSources.length > 1) {
    const kinds = new Set(linkedSources.map((source) => source.kind));
    if (kinds.size === 1 && kinds.has("secondary_academic")) {
      warnings.push("As fontes vinculadas são estudos secundários; procure, quando possível, os testemunhos primários discutidos por eles.");
    }
    if (linkedSources.some((source) => source.limitations.length > 0)) {
      warnings.push("Uma ou mais fontes vinculadas já possuem limitações registradas; considere-as nesta comparação.");
    }
  }

  return {
    comparisonId: comparison.id,
    categoryLabel: comparisonCategoryLabel(comparison.category),
    warnings,
    sourceCount: linkedSources.length,
    report: [
      `Assunto: ${comparison.subject.trim() || "não delimitado"}`,
      `Classificação informada pelo pesquisador: ${labels[comparison.category]}.`,
      `Posição A: ${comparison.positionA.summary.trim() || "não descrita"}`,
      `Posição B: ${comparison.positionB.summary.trim() || "não descrita"}`,
      `Fontes distintas vinculadas: ${linkedSources.length}.`,
      `Justificativa: ${comparison.reviewerNotes.trim() || "não registrada"}`,
      "Este relatório organiza os dados fornecidos. Não autentica fontes, não verifica a exatidão das citações e não decide qual posição é verdadeira.",
    ],
  };
}
