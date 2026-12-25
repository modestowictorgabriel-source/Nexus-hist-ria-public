import type { SourceKind, SourceRecord, ValidationIssue } from "./research";

export interface SourceReview {
  sourceId: string;
  completeness: "complete" | "partial" | "incomplete";
  missingFields: string[];
  notes: string[];
}

export interface DuplicateCandidate {
  firstSourceId: string;
  secondSourceId: string;
  matchedBy: "same_url" | "same_archive_url" | "same_normalized_title";
  normalizedValue: string;
}

const clean = (value?: string): string => (value ?? "").trim();

export function normalizeSourceTitle(title: string): string {
  return title
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

/**
 * Canonicalizes a URL for comparison only. It does not fetch the URL,
 * establish ownership, or prove that the linked document is authentic.
 */
export function normalizeSourceUrl(raw?: string): string | undefined {
  const value = clean(raw);
  if (!value) return undefined;

  try {
    const parsed = new URL(value);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return undefined;
    }
    parsed.hash = "";
    parsed.hostname = parsed.hostname.toLocaleLowerCase();
    if (parsed.pathname.length > 1) {
      parsed.pathname = parsed.pathname.replace(/\/+$/, "");
    }
    const trackingKeys = [...parsed.searchParams.keys()].filter((key) =>
      /^(utm_.+|fbclid|gclid)$/i.test(key)
    );
    trackingKeys.forEach((key) => parsed.searchParams.delete(key));
    parsed.searchParams.sort();
    return parsed.toString();
  } catch {
    return undefined;
  }
}

export function reviewSourceRecord(source: SourceRecord): SourceReview {
  const missingFields: string[] = [];
  const notes: string[] = [];

  if (!clean(source.title)) missingFields.push("Título");
  if (!clean(source.authorOrInstitution)) missingFields.push("Autor ou instituição");
  if (!clean(source.publicationDate)) missingFields.push("Data de publicação");
  if (!clean(source.originalDate)) missingFields.push("Data original do documento/vestígio");
  if (!clean(source.language)) missingFields.push("Idioma");
  if (!clean(source.provenanceNotes)) missingFields.push("Procedência e forma de consulta");
  if (source.limitations.length === 0) missingFields.push("Limitações conhecidas");

  if (!clean(source.url) && !clean(source.archiveUrl)) {
    notes.push("Nenhum endereço ou registro de arquivo foi informado.");
  }
  if (clean(source.url) && !normalizeSourceUrl(source.url)) {
    notes.push("O endereço principal não parece ser uma URL HTTP ou HTTPS válida.");
  }
  if (clean(source.archiveUrl) && !normalizeSourceUrl(source.archiveUrl)) {
    notes.push("O endereço de arquivo não parece ser uma URL HTTP ou HTTPS válida.");
  }

  const completeness =
    missingFields.length === 0 && notes.length === 0
      ? "complete"
      : missingFields.length >= 4
        ? "incomplete"
        : "partial";

  return { sourceId: source.id, completeness, missingFields, notes };
}

/**
 * Structural and metadata checks only. This function cannot authenticate a
 * document, assess an author's credibility, or decide historical truth.
 */
export function validateSourceRecord(source: SourceRecord): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const add = (code: string, message: string) =>
    issues.push({ code, message, recordId: source.id });

  if (!clean(source.id)) add("SOURCE_ID_EMPTY", "A fonte precisa de um identificador.");
  if (!clean(source.title)) add("SOURCE_TITLE_EMPTY", "Informe o título da fonte.");
  if (!clean(source.provenanceNotes)) {
    add("SOURCE_PROVENANCE_MISSING", "Registre a procedência e como a fonte foi consultada.");
  }
  if (clean(source.url) && !normalizeSourceUrl(source.url)) {
    add("SOURCE_URL_INVALID", "O endereço principal deve ser uma URL HTTP ou HTTPS válida.");
  }
  if (clean(source.archiveUrl) && !normalizeSourceUrl(source.archiveUrl)) {
    add("SOURCE_ARCHIVE_URL_INVALID", "O endereço de arquivo deve ser uma URL HTTP ou HTTPS válida.");
  }
  if (!Array.isArray(source.limitations)) {
    add("SOURCE_LIMITATIONS_INVALID", "As limitações devem ser registradas em uma lista.");
  }
  return issues;
}

/**
 * Finds possible duplicates by exact canonical URL or normalized title.
 * A match is a review prompt, not proof that two records describe the
 * same edition, translation, artifact, or historical witness.
 */
export function findDuplicateSourceCandidates(
  sources: SourceRecord[]
): DuplicateCandidate[] {
  const candidates: DuplicateCandidate[] = [];
  const seen = new Set<string>();

  for (let i = 0; i < sources.length; i += 1) {
    for (let j = i + 1; j < sources.length; j += 1) {
      const first = sources[i];
      const second = sources[j];
      let matchedBy: DuplicateCandidate["matchedBy"] | undefined;
      let normalizedValue = "";

      const firstUrl = normalizeSourceUrl(first.url);
      const secondUrl = normalizeSourceUrl(second.url);
      const firstArchive = normalizeSourceUrl(first.archiveUrl);
      const secondArchive = normalizeSourceUrl(second.archiveUrl);
      const firstTitle = normalizeSourceTitle(first.title);
      const secondTitle = normalizeSourceTitle(second.title);

      if (firstUrl && secondUrl && firstUrl === secondUrl) {
        matchedBy = "same_url";
        normalizedValue = firstUrl;
      } else if (firstArchive && secondArchive && firstArchive === secondArchive) {
        matchedBy = "same_archive_url";
        normalizedValue = firstArchive;
      } else if (firstTitle && secondTitle && firstTitle === secondTitle) {
        matchedBy = "same_normalized_title";
        normalizedValue = firstTitle;
      }

      if (matchedBy) {
        const key = [first.id, second.id, matchedBy].join(":");
        if (!seen.has(key)) {
          seen.add(key);
          candidates.push({
            firstSourceId: first.id,
            secondSourceId: second.id,
            matchedBy,
            normalizedValue,
          });
        }
      }
    }
  }

  return candidates;
}

export function sourceKindLabel(kind: SourceKind): string {
  switch (kind) {
    case "primary":
      return "Fonte primária";
    case "secondary_academic":
      return "Estudo acadêmico";
    case "reference":
      return "Obra de referência";
    default:
      return "Outro / não classificado";
  }
}
