import type {
  ClaimRecord,
  ResearchDossier,
  SourceRecord,
} from "./research";

export type EvidenceWarningCode =
  | "NO_SOURCES"
  | "ONLY_SECONDARY_SOURCES"
  | "ONLY_ONE_SOURCE"
  | "PROVENANCE_INCOMPLETE"
  | "LIMITATIONS_NOT_RECORDED"
  | "NO_COUNTER_EVIDENCE_REVIEW"
  | "SOURCE_KIND_UNCLEAR"
  | "SOURCE_NOT_LINKED";

export interface EvidenceWarning {
  code: EvidenceWarningCode;
  severity: "info" | "caution" | "high";
  message: string;
  sourceIds?: string[];
}

/**
 * Produces transparent research-process warnings.
 *
 * This is NOT an automated truth detector, authenticity check, or
 * historiographical verdict. A primary source can be biased or misleading;
 * several sources can all repeat the same earlier account.
 */
export function reviewClaimEvidence(
  claim: ClaimRecord,
  dossier: ResearchDossier
): EvidenceWarning[] {
  const warnings: EvidenceWarning[] = [];
  const linkedSources = dossier.sources.filter((source) =>
    claim.sourceIds.includes(source.id)
  );

  if (claim.sourceIds.length === 0 || linkedSources.length === 0) {
    warnings.push({
      code: "NO_SOURCES",
      severity: "high",
      message: "Esta afirmação ainda não possui fontes vinculadas.",
    });
    return warnings;
  }

  if (linkedSources.length === 1) {
    warnings.push({
      code: "ONLY_ONE_SOURCE",
      severity: "caution",
      message:
        "Há apenas uma fonte vinculada. Procure confirmação independente quando isso for possível.",
      sourceIds: linkedSources.map((source) => source.id),
    });
  }

  const primarySources = linkedSources.filter(
    (source) => source.kind === "primary"
  );
  const secondarySources = linkedSources.filter(
    (source) => source.kind === "secondary_academic"
  );

  if (primarySources.length === 0 && secondarySources.length > 0) {
    warnings.push({
      code: "ONLY_SECONDARY_SOURCES",
      severity: "info",
      message:
        "As fontes vinculadas são secundárias acadêmicas. Verifique quais documentos ou vestígios primários sustentam a análise.",
      sourceIds: secondarySources.map((source) => source.id),
    });
  }

  const incompleteProvenance = linkedSources.filter(
    (source) => !source.provenanceNotes.trim()
  );
  if (incompleteProvenance.length > 0) {
    warnings.push({
      code: "PROVENANCE_INCOMPLETE",
      severity: "high",
      message:
        "Registre como cada fonte foi localizada, identificada e consultada.",
      sourceIds: incompleteProvenance.map((source) => source.id),
    });
  }

  const missingLimitations = linkedSources.filter(
    (source) => source.limitations.length === 0
  );
  if (missingLimitations.length > 0) {
    warnings.push({
      code: "LIMITATIONS_NOT_RECORDED",
      severity: "caution",
      message:
        "As limitações dessas fontes ainda não foram registradas. Considere lacunas, preservação, tradução, autoria e contexto.",
      sourceIds: missingLimitations.map((source) => source.id),
    });
  }

  if (claim.counterEvidence.length === 0) {
    warnings.push({
      code: "NO_COUNTER_EVIDENCE_REVIEW",
      severity: "caution",
      message:
        "Nenhuma contraevidência foi registrada. Isso não prova que ela exista, mas indica que a busca por objeções ainda precisa ser documentada.",
    });
  }

  return warnings;
}

export function summarizeEvidenceReview(
  dossier: ResearchDossier
): { reviewedClaims: number; warningCount: number; highRiskCount: number } {
  const reviews = dossier.claims.map((claim) =>
    reviewClaimEvidence(claim, dossier)
  );
  const allWarnings = reviews.flat();

  return {
    reviewedClaims: dossier.claims.length,
    warningCount: allWarnings.length,
    highRiskCount: allWarnings.filter(
      (warning) => warning.severity === "high"
    ).length,
  };
}

export function describeSourceKind(source: SourceRecord): string {
  switch (source.kind) {
    case "primary":
      return "Fonte primária";
    case "secondary_academic":
      return "Estudo acadêmico";
    case "reference":
      return "Obra de referência";
    default:
      return "Tipo de fonte não classificado";
  }
}
