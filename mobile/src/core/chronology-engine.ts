/**
 * NEXUS HISTORIA — Chronology Engine
 *
 * Uses astronomical year numbering internally:
 * 1 CE = 1, 1 BCE = 0, 2 BCE = -1.
 * Date ranges are estimates supplied by researchers, not automatically
 * verified dates. Overlap means chronological precision is insufficient
 * to establish a strict order; it is not itself a contradiction.
 */

export type ChronologyDating = "established" | "approximate" | "disputed" | "unknown";

export interface ChronologyEvent {
  id: string;
  title: string;
  startYear: number;
  endYear: number;
  dating: ChronologyDating;
  sourceIds: string[];
  explanation: string;
}

export interface ChronologyIssue {
  code: string;
  eventId: string;
  message: string;
}

export interface ChronologyRelation {
  firstEventId: string;
  secondEventId: string;
  relation: "before" | "after" | "overlap" | "same_range";
  explanation: string;
}

export interface TimelineGroup {
  label: string;
  events: ChronologyEvent[];
}

export function toAstronomicalYear(year: number, era: "BCE" | "CE"): number {
  if (!Number.isInteger(year) || year < 1) {
    throw new Error("O ano precisa ser um inteiro positivo.");
  }
  return era === "BCE" ? 1 - year : year;
}

export function formatHistoricalYear(year: number): string {
  if (!Number.isInteger(year)) return "data inválida";
  if (year <= 0) return `${1 - year} a.C.`;
  return `${year} d.C.`;
}

export function formatDateRange(startYear: number, endYear: number): string {
  if (startYear > endYear) return "intervalo inválido";
  if (startYear === endYear) return formatHistoricalYear(startYear);
  return `${formatHistoricalYear(startYear)} – ${formatHistoricalYear(endYear)}`;
}

export function validateChronologyEvent(event: ChronologyEvent): ChronologyIssue[] {
  const issues: ChronologyIssue[] = [];
  if (!event.id.trim()) {
    issues.push({ code: "EVENT_ID_EMPTY", eventId: event.id, message: "O acontecimento precisa de identificador." });
  }
  if (!event.title.trim()) {
    issues.push({ code: "EVENT_TITLE_EMPTY", eventId: event.id, message: "Informe o nome do acontecimento." });
  }
  if (!Number.isInteger(event.startYear) || !Number.isInteger(event.endYear)) {
    issues.push({ code: "YEAR_NOT_INTEGER", eventId: event.id, message: "As datas devem ser anos inteiros no padrão astronômico." });
  }
  if (event.startYear > event.endYear) {
    issues.push({ code: "DATE_RANGE_REVERSED", eventId: event.id, message: "O início não pode ser posterior ao fim." });
  }
  if (!event.explanation.trim()) {
    issues.push({ code: "DATING_EXPLANATION_MISSING", eventId: event.id, message: "Explique a base da datação ou a incerteza." });
  }
  if (event.dating === "established" && event.sourceIds.length === 0) {
    issues.push({ code: "ESTABLISHED_WITHOUT_SOURCE", eventId: event.id, message: "Uma data classificada como estabelecida precisa de ao menos uma fonte vinculada." });
  }
  return issues;
}

/**
 * Compares intervals. A strict before/after relation is returned only when
 * the intervals do not overlap. Overlap is not evidence of a contradiction.
 */
export function compareChronologyEvents(
  first: ChronologyEvent,
  second: ChronologyEvent
): ChronologyRelation {
  if (first.startYear === second.startYear && first.endYear === second.endYear) {
    return {
      firstEventId: first.id,
      secondEventId: second.id,
      relation: "same_range",
      explanation: "Os intervalos informados são idênticos; isso não significa que os acontecimentos sejam o mesmo.",
    };
  }
  if (first.endYear < second.startYear) {
    return {
      firstEventId: first.id,
      secondEventId: second.id,
      relation: "before",
      explanation: "O intervalo do primeiro termina antes de começar o segundo.",
    };
  }
  if (second.endYear < first.startYear) {
    return {
      firstEventId: first.id,
      secondEventId: second.id,
      relation: "after",
      explanation: "O intervalo do primeiro começa depois de terminar o segundo.",
    };
  }
  return {
    firstEventId: first.id,
    secondEventId: second.id,
    relation: "overlap",
    explanation: "Os intervalos se sobrepõem; com estas estimativas não é possível estabelecer uma ordem estrita.",
  };
}

export function sortChronology(events: ChronologyEvent[]): ChronologyEvent[] {
  return [...events].sort((a, b) =>
    a.startYear - b.startYear ||
    a.endYear - b.endYear ||
    a.title.localeCompare(b.title)
  );
}

export function findChronologyRelations(events: ChronologyEvent[]): ChronologyRelation[] {
  const relations: ChronologyRelation[] = [];
  for (let i = 0; i < events.length; i += 1) {
    for (let j = i + 1; j < events.length; j += 1) {
      relations.push(compareChronologyEvents(events[i], events[j]));
    }
  }
  return relations;
}

export function findDuplicateChronologyIds(events: ChronologyEvent[]): string[] {
  const counts = new Map<string, number>();
  for (const event of events) counts.set(event.id, (counts.get(event.id) ?? 0) + 1);
  return [...counts.entries()].filter(([, count]) => count > 1).map(([id]) => id);
}
