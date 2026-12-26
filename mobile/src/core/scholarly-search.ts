export type ResearchProvider = "OpenAlex" | "Crossref" | "Internet Archive" | "Library of Congress";

export interface ScholarlySearchResult {
  id: string;
  title: string;
  year?: number;
  authors: string[];
  venue?: string;
  doi?: string;
  landingPage?: string;
  openAccessUrl?: string;
  workType?: string;
  provider: ResearchProvider;
  metadataNote: string;
}

interface OpenAlexWork {
  id?: string;
  doi?: string | null;
  title?: string | null;
  publication_year?: number | null;
  type?: string | null;
  authorships?: Array<{ author?: { display_name?: string } }>;
  primary_location?: {
    landing_page_url?: string | null;
    source?: { display_name?: string | null };
  } | null;
  open_access?: { oa_url?: string | null } | null;
}
interface CrossrefWork {
  DOI?: string;
  title?: string[];
  author?: Array<{ given?: string; family?: string }>;
  "published-print"?: { "date-parts"?: number[][] };
  "published-online"?: { "date-parts"?: number[][] };
  "container-title"?: string[];
  type?: string;
  URL?: string;
}
interface ArchiveWork {
  identifier?: string;
  title?: string;
  creator?: string | string[];
  date?: string;
  mediatype?: string;
}
interface LibraryCongressItem {
  id?: string;
  title?: string;
  date?: string;
  contributor?: string[];
  url?: string;
  description?: string[];
  type?: string[];
}
interface ProviderResult {
  provider: ResearchProvider;
  works: ScholarlySearchResult[];
}

const metadataCaution =
  "Registro de catálogo para descoberta. O metadado não comprova revisão por pares, autenticidade documental ou correção histórica.";

export function normalizeResearchTitle(value: string): string {
  return value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase().replace(/[^a-z0-9]+/g, " ").trim().replace(/\s+/g, " ");
}

function yearFromDateParts(parts?: number[][]): number | undefined {
  const year = parts?.[0]?.[0];
  return typeof year === "number" && Number.isInteger(year) && year > 0 ? year : undefined;
}

function withTimeout(parent?: AbortSignal, timeoutMs = 15000): { signal: AbortSignal; dispose: () => void } {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const abort = () => controller.abort();
  parent?.addEventListener("abort", abort, { once: true });
  return { signal: controller.signal, dispose: () => {
    clearTimeout(timer);
    parent?.removeEventListener("abort", abort);
  }};
}

async function requestJson<T>(url: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(url, { method: "GET", headers: { Accept: "application/json" }, signal });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json() as Promise<T>;
}

async function searchOpenAlex(query: string, perPage: number, signal?: AbortSignal): Promise<ProviderResult> {
  const params = new URLSearchParams({
    search: query, "per-page": String(perPage),
    select: "id,doi,title,publication_year,type,authorships,primary_location,open_access",
  });
  const timeout = withTimeout(signal);
  try {
    const data = await requestJson<{ results?: OpenAlexWork[] }>(`https://api.openalex.org/works?${params}`, timeout.signal);
    if (!Array.isArray(data.results)) throw new Error("Formato inesperado do OpenAlex.");
    return { provider: "OpenAlex", works: data.results.filter((w) => w.title?.trim()).map((w, i) => ({
      id: w.id ?? `openalex-${i}`, title: w.title!.trim(), year: w.publication_year ?? undefined,
      authors: (w.authorships ?? []).map((a) => a.author?.display_name?.trim()).filter((v): v is string => Boolean(v)).slice(0, 8),
      venue: w.primary_location?.source?.display_name ?? undefined, doi: w.doi ?? undefined,
      landingPage: w.primary_location?.landing_page_url ?? undefined, openAccessUrl: w.open_access?.oa_url ?? undefined,
      workType: w.type ?? undefined, provider: "OpenAlex", metadataNote: metadataCaution,
    })) };
  } finally { timeout.dispose(); }
}

async function searchCrossref(query: string, perPage: number, signal?: AbortSignal): Promise<ProviderResult> {
  const params = new URLSearchParams({
    "query.bibliographic": query, rows: String(perPage),
    select: "DOI,title,author,published-print,published-online,container-title,type,URL",
  });
  const timeout = withTimeout(signal);
  try {
    const data = await requestJson<{ message?: { items?: CrossrefWork[] } }>(`https://api.crossref.org/works?${params}`, timeout.signal);
    if (!Array.isArray(data.message?.items)) throw new Error("Formato inesperado do Crossref.");
    return { provider: "Crossref", works: data.message.items.filter((w) => w.title?.[0]?.trim()).map((w, i) => ({
      id: w.DOI ? `crossref-${w.DOI}` : `crossref-${i}`, title: w.title![0].trim(),
      year: yearFromDateParts(w["published-print"]?.["date-parts"]) ?? yearFromDateParts(w["published-online"]?.["date-parts"]),
      authors: (w.author ?? []).map((a) => [a.given, a.family].filter(Boolean).join(" ")).filter(Boolean).slice(0, 8),
      venue: w["container-title"]?.[0], doi: w.DOI, landingPage: w.URL,
      workType: w.type, provider: "Crossref", metadataNote: metadataCaution,
    })) };
  } finally { timeout.dispose(); }
}

async function searchInternetArchive(query: string, perPage: number, signal?: AbortSignal): Promise<ProviderResult> {
  const params = new URLSearchParams();
  params.set("q", query);
  ["identifier", "title", "creator", "date", "mediatype"].forEach((field) => params.append("fl[]", field));
  params.set("rows", String(perPage));
  params.set("page", "1");
  params.set("output", "json");
  const timeout = withTimeout(signal);
  try {
    const data = await requestJson<{ response?: { docs?: ArchiveWork[] } }>(`https://archive.org/advancedsearch.php?${params}`, timeout.signal);
    if (!Array.isArray(data.response?.docs)) throw new Error("Formato inesperado do Internet Archive.");
    return { provider: "Internet Archive", works: data.response.docs.filter((w) => w.title?.trim()).map((w, i) => {
      const identifier = w.identifier ?? `archive-${i}`;
      const creator = Array.isArray(w.creator) ? w.creator : w.creator ? [w.creator] : [];
      return {
        id: `archive-${identifier}`, title: w.title!.trim(), year: w.date ? Number(String(w.date).slice(0, 4)) || undefined : undefined,
        authors: creator.slice(0, 8), landingPage: `https://archive.org/details/${encodeURIComponent(identifier)}`,
        workType: w.mediatype ?? "item de arquivo digital", provider: "Internet Archive" as const,
        metadataNote: "Item localizado no catálogo do Internet Archive. Verifique a edição, digitalização, direitos e proveniência antes de tratar o item como fonte primária.",
      };
    }) };
  } finally { timeout.dispose(); }
}

/**
 * Searches three independent discovery catalogs. Results are bibliographic leads,
 * not verified evidence. Provider failures are isolated so one outage does not
 * discard successful results from the other catalogs.
 */

async function searchLibraryOfCongress(query: string, perPage: number, signal?: AbortSignal): Promise<ProviderResult> {
  const params = new URLSearchParams({
    q: query,
    fo: "json",
    c: String(perPage),
    sp: "1",
  });
  const timeout = withTimeout(signal);
  try {
    const data = await requestJson<{ results?: LibraryCongressItem[] }>(
      `https://www.loc.gov/search/?${params}`,
      timeout.signal,
    );
    if (!Array.isArray(data.results)) throw new Error("Formato inesperado da Library of Congress.");
    return {
      provider: "Library of Congress",
      works: data.results.filter((item) => item.title?.trim()).map((item, index) => {
        const yearMatch = item.date?.match(/(?:1[0-9]{3}|20[0-9]{2})/);
        return {
          id: item.id ?? `loc-${index}-${normalizeResearchTitle(item.title ?? "")}`,
          title: item.title!.trim(),
          year: yearMatch ? Number(yearMatch[0]) : undefined,
          authors: (item.contributor ?? []).map((name) => name.trim()).filter(Boolean).slice(0, 8),
          landingPage: item.url,
          workType: item.type?.slice(0, 2).join(", ") || "registro de acervo",
          provider: "Library of Congress" as const,
          metadataNote: "Registro localizado no catálogo da Library of Congress. O item pode ser fonte primária, reprodução, descrição catalográfica ou material secundário; confira o objeto, a coleção, a data, a autoria e a procedência na página original.",
        };
      }),
    };
  } finally {
    timeout.dispose();
  }
}

export function mergeScholarlyResults(items: ScholarlySearchResult[]): ScholarlySearchResult[] {
  const unique = new Map<string, ScholarlySearchResult>();
  for (const item of items) {
    const doiKey = item.doi?.toLowerCase().replace(/^https?:\/\/(dx\.)?doi\.org\//, "").trim();
    const titleKey = normalizeResearchTitle(item.title);
    // Empty or unusable titles must never collapse unrelated catalog records.
    const key = doiKey
      ? `doi:${doiKey}`
      : titleKey
        ? `title:${titleKey}`
        : `record:${item.provider}:${item.id}`;
    const previous = unique.get(key);
    if (!previous) unique.set(key, item);
    else {
      const richer = [item, previous].sort((a, b) =>
        (b.authors.length + Number(Boolean(b.year)) + Number(Boolean(b.venue)) + Number(Boolean(b.openAccessUrl))) -
        (a.authors.length + Number(Boolean(a.year)) + Number(Boolean(a.venue)) + Number(Boolean(a.openAccessUrl))),
      )[0];
      unique.set(key, { ...richer, metadataNote: `Encontrado em mais de um catálogo (${[...new Set([previous.provider, item.provider])].join(", ")}). ${richer.metadataNote}` });
    }
  }
  return [...unique.values()];
}

/**
 * Stable, query-aware ordering for discovery results. This ranks catalog
 * metadata only; it is not a measure of historical truth or source quality.
 */
export function rankScholarlyResults(
  items: ScholarlySearchResult[],
  query: string,
): ScholarlySearchResult[] {
  const normalizedQuery = normalizeResearchTitle(query);
  const tokens = [...new Set(normalizedQuery.split(" ").filter((token) => token.length > 1))];
  if (tokens.length === 0) return [...items];

  const score = (item: ScholarlySearchResult): number => {
    const title = normalizeResearchTitle(item.title);
    const titleTokens = new Set(title.split(" "));
    const authorText = normalizeResearchTitle(item.authors.join(" "));
    const venueText = normalizeResearchTitle(item.venue ?? "");
    const matchedTitle = tokens.filter((token) => titleTokens.has(token)).length;
    const matchedAuthor = tokens.filter((token) => authorText.includes(token)).length;
    const matchedVenue = tokens.filter((token) => venueText.includes(token)).length;
    const phraseBonus = title.includes(normalizedQuery) ? 100 : 0;
    return phraseBonus + matchedTitle * 12 + matchedAuthor * 2 + matchedVenue;
  };

  return items
    .map((item, index) => ({ item, index, score: score(item) }))
    .sort((a, b) =>
      b.score - a.score ||
      (b.item.authors.length + Number(Boolean(b.item.year)) + Number(Boolean(b.item.venue)) + Number(Boolean(b.item.openAccessUrl))) -
        (a.item.authors.length + Number(Boolean(a.item.year)) + Number(Boolean(a.item.venue)) + Number(Boolean(a.item.openAccessUrl))) ||
      a.item.title.localeCompare(b.item.title) ||
      a.index - b.index,
    )
    .map(({ item }) => item);
}

export async function searchScholarlyWorks(
  query: string,
  options: {
    perPage?: number;
    signal?: AbortSignal;
    onProviderResults?: (results: ScholarlySearchResult[]) => void;
  } = {},
): Promise<ScholarlySearchResult[]> {
  const clean = query.trim().replace(/\s+/g, " ");
  if (clean.length < 3) throw new Error("A busca precisa ter pelo menos 3 caracteres.");
  if (options.signal?.aborted) throw new Error("A pesquisa foi cancelada.");
  const perPage = Math.min(15, Math.max(1, Math.floor(options.perPage ?? 10)));
  const accumulated: ScholarlySearchResult[] = [];
  const providers = [
    searchOpenAlex(clean, perPage, options.signal),
    searchCrossref(clean, perPage, options.signal),
    searchInternetArchive(clean, perPage, options.signal),
    searchLibraryOfCongress(clean, perPage, options.signal),
  ].map((request) => request.then((result) => {
    accumulated.push(...result.works);
    options.onProviderResults?.(rankScholarlyResults(mergeScholarlyResults(accumulated), clean).slice(0, perPage * 3));
    return result;
  }));
  const settled = await Promise.allSettled(providers);
  const successful = settled.filter((item): item is PromiseFulfilledResult<ProviderResult> => item.status === "fulfilled");
  if (successful.length === 0) {
    const reason = settled.find((item): item is PromiseRejectedResult => item.status === "rejected")?.reason;
    if (reason instanceof Error && reason.name === "AbortError") throw new Error("A pesquisa excedeu o tempo limite ou foi cancelada. Tente novamente.");
    throw new Error("Os catálogos de pesquisa estão indisponíveis no momento. Tente novamente mais tarde.");
  }
  return rankScholarlyResults(mergeScholarlyResults(accumulated), clean).slice(0, perPage * 3);
}
