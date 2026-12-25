/**
 * NEXUS HISTORIA — evidence-first research model.
 *
 * These types describe how research is recorded. They do not contain
 * historical assertions or claim that any source has been verified.
 */

export type SourceKind =
  | "primary"
  | "secondary_academic"
  | "reference"
  | "other";

export type ClaimStatus =
  | "well_supported"
  | "supported"
  | "debated"
  | "hypothesis"
  | "unverified"
  | "rejected";

export interface SourceRecord {
  id: string;
  title: string;
  authorOrInstitution?: string;
  kind: SourceKind;
  publicationDate?: string;
  originalDate?: string;
  url?: string;
  archiveUrl?: string;
  language?: string;
  provenanceNotes: string;
  limitations: string[];
}

export interface ClaimRecord {
  id: string;
  statement: string;
  status: ClaimStatus;
  sourceIds: string[];
  confidence?: number;
  reasoning: string;
  counterEvidence: string[];
  lastReviewedAt?: string;
}

export interface ResearchDossier {
  id: string;
  title: string;
  question: string;
  scope: string;
  sources: SourceRecord[];
  claims: ClaimRecord[];
  updatedAt: string;
}

export interface ValidationIssue {
  code: string;
  message: string;
  recordId?: string;
}

/**
 * Checks dossier structure only. It does not verify whether sources are
 * authentic, whether an interpretation is correct, or whether evidence
 * is historically sufficient.
 */
export function validateDossier(
  dossier: ResearchDossier
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const sourceIds = new Set<string>();
  const claimIds = new Set<string>();

  for (const source of dossier.sources) {
    if (!source.id.trim()) {
      issues.push({ code: "SOURCE_ID_EMPTY", message: "A source has no ID." });
    } else if (sourceIds.has(source.id)) {
      issues.push({
        code: "SOURCE_ID_DUPLICATE",
        message: `Duplicate source ID: ${source.id}`,
        recordId: source.id,
      });
    }
    sourceIds.add(source.id);

    if (!source.title.trim()) {
      issues.push({
        code: "SOURCE_TITLE_EMPTY",
        message: "A source has no title.",
        recordId: source.id,
      });
    }
    if (!source.provenanceNotes.trim()) {
      issues.push({
        code: "SOURCE_PROVENANCE_MISSING",
        message: "Record how this source was obtained and identified.",
        recordId: source.id,
      });
    }
  }

  for (const claim of dossier.claims) {
    if (!claim.id.trim()) {
      issues.push({ code: "CLAIM_ID_EMPTY", message: "A claim has no ID." });
    } else if (claimIds.has(claim.id)) {
      issues.push({
        code: "CLAIM_ID_DUPLICATE",
        message: `Duplicate claim ID: ${claim.id}`,
        recordId: claim.id,
      });
    }
    claimIds.add(claim.id);

    if (!claim.statement.trim()) {
      issues.push({
        code: "CLAIM_EMPTY",
        message: "A claim has no statement.",
        recordId: claim.id,
      });
    }

    if (!claim.reasoning.trim()) {
      issues.push({
        code: "REASONING_MISSING",
        message: "Explain how the evidence supports or challenges this claim.",
        recordId: claim.id,
      });
    }

    if (
      claim.confidence !== undefined &&
      (claim.confidence < 0 || claim.confidence > 1)
    ) {
      issues.push({
        code: "CONFIDENCE_OUT_OF_RANGE",
        message: "Confidence must be between 0 and 1.",
        recordId: claim.id,
      });
    }

    if (
      (claim.status === "well_supported" || claim.status === "supported") &&
      claim.sourceIds.length === 0
    ) {
      issues.push({
        code: "SUPPORTED_WITHOUT_SOURCES",
        message: "A supported claim must reference at least one source.",
        recordId: claim.id,
      });
    }

    for (const sourceId of claim.sourceIds) {
      if (!sourceIds.has(sourceId)) {
        issues.push({
          code: "SOURCE_REFERENCE_MISSING",
          message: `Claim references an unknown source: ${sourceId}`,
          recordId: claim.id,
        });
      }
    }
  }

  return issues;
}
