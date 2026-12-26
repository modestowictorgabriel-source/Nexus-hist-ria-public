export interface HistoricalImageResult {
  id: string;
  title: string;
  thumbnailUrl: string;
  originalUrl: string;
  sourcePageUrl: string;
  description?: string;
  creator?: string;
  date?: string;
  license?: string;
  credit?: string;
  provider: "Wikimedia Commons" | "The Metropolitan Museum of Art" | "Art Institute of Chicago";
  caution: string;
}

interface CommonsPage {
  pageid?: number;
  title?: string;
  imageinfo?: Array<{
    thumburl?: string;
    url?: string;
    descriptionurl?: string;
    extmetadata?: Record<string, { value?: string }>;
  }>;
}
interface CommonsResponse {
  query?: { pages?: Record<string, CommonsPage> };
}

function plainText(value?: string): string | undefined {
  if (!value) return undefined;
  const text = value.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"')
    .replace(/\s+/g, " ").trim();
  return text || undefined;
}

/**
 * Finds historical/archival images in Wikimedia Commons and preserves
 * attribution and licensing metadata. Commons search is discovery, not proof
 * that an image depicts the event claimed by the query.
 */
async function searchCommonsImages(
  query: string,
  options: { limit?: number; signal?: AbortSignal } = {},
): Promise<HistoricalImageResult[]> {
  const clean = query.trim().replace(/\s+/g, " ");
  if (clean.length < 3) throw new Error("A busca de imagens precisa ter pelo menos 3 caracteres.");
  if (options.signal?.aborted) throw new Error("A pesquisa foi cancelada.");
  const params = new URLSearchParams({
    action: "query",
    generator: "search",
    gsrsearch: `filetype:bitmap ${clean}`,
    gsrnamespace: "6",
    gsrlimit: String(Math.min(12, Math.max(1, Math.floor(options.limit ?? 6)))),
    prop: "imageinfo",
    iiprop: "url|extmetadata",
    iiurlwidth: "720",
    format: "json",
    origin: "*",
  });
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  const abort = () => controller.abort();
  options.signal?.addEventListener("abort", abort, { once: true });
  try {
    const response = await fetch(`https://commons.wikimedia.org/w/api.php?${params}`, {
      headers: { Accept: "application/json" }, signal: controller.signal,
    });
    if (!response.ok) throw new Error(`Wikimedia Commons respondeu HTTP ${response.status}.`);
    const data = await response.json() as CommonsResponse;
    const pages = Object.values(data.query?.pages ?? {});
    return pages.flatMap((page) => {
      const info = page.imageinfo?.[0];
      if (!page.title || !info?.url || !info.thumburl || !info.descriptionurl) return [];
      const meta = info.extmetadata ?? {};
      return [{
        id: String(page.pageid ?? page.title),
        title: page.title.replace(/^File:/, ""),
        thumbnailUrl: info.thumburl,
        originalUrl: info.url,
        sourcePageUrl: info.descriptionurl,
        description: plainText(meta.ImageDescription?.value),
        creator: plainText(meta.Artist?.value),
        date: plainText(meta.DateTimeOriginal?.value ?? meta.DateTime?.value),
        license: plainText(meta.LicenseShortName?.value ?? meta.UsageTerms?.value),
        credit: plainText(meta.Credit?.value),
        provider: "Wikimedia Commons" as const,
        caution: "Imagem localizada por busca textual. Confirme visualmente o objeto, a data, o contexto e a relação com a afirmação histórica antes de usá-la como comprovação.",
      }];
    });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new Error("A busca de imagens excedeu o tempo limite ou foi cancelada.");
    }
    throw error instanceof Error ? error : new Error("Não foi possível consultar o Wikimedia Commons.");
  } finally {
    clearTimeout(timer);
    options.signal?.removeEventListener("abort", abort);
  }
}

interface MetObjectRecord {
  objectID?: number;
  accessionNumber?: string;
  isPublicDomain?: boolean;
  primaryImage?: string;
  primaryImageSmall?: string;
  title?: string;
  artistDisplayName?: string;
  objectDate?: string;
  culture?: string;
  period?: string;
  medium?: string;
  department?: string;
  objectName?: string;
  creditLine?: string;
  repository?: string;
  objectURL?: string;
  linkResource?: string;
}

/**
 * Searches The Met's official collection API. Only images explicitly marked
 * isPublicDomain=true are returned, with CC0 attribution and the museum object
 * page preserved. A catalog record/image is not, by itself, proof of a claim.
 */
export async function searchMetMuseumImages(
  query: string,
  options: { limit?: number; signal?: AbortSignal } = {},
): Promise<HistoricalImageResult[]> {
  const clean = query.trim().replace(/\s+/g, " ");
  if (clean.length < 3) throw new Error("A busca de imagens precisa ter pelo menos 3 caracteres.");
  if (options.signal?.aborted) throw new Error("A pesquisa foi cancelada.");

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  const abort = () => controller.abort();
  options.signal?.addEventListener("abort", abort, { once: true });
  try {
    const params = new URLSearchParams({
      q: clean,
      hasImages: "true",
      offset: "0",
      limit: String(Math.min(30, Math.max(6, Math.floor((options.limit ?? 6) * 3)))),
    });
    const searchResponse = await fetch(
      `https://collectionapi.metmuseum.org/public/collection/v1.1/search?${params}`,
      { headers: { Accept: "application/json" }, signal: controller.signal },
    );
    if (!searchResponse.ok) throw new Error(`The Met respondeu HTTP ${searchResponse.status}.`);
    const searchData = await searchResponse.json() as { objectIDs?: number[] | null };
    const objectIDs = Array.isArray(searchData.objectIDs) ? searchData.objectIDs.slice(0, 18) : [];
    if (objectIDs.length === 0) return [];

    const records = await Promise.all(objectIDs.map(async (objectID) => {
      try {
        const response = await fetch(
          `https://collectionapi.metmuseum.org/public/collection/v1/objects/${objectID}`,
          { headers: { Accept: "application/json" }, signal: controller.signal },
        );
        if (!response.ok) return null;
        return await response.json() as MetObjectRecord;
      } catch {
        if (controller.signal.aborted) throw new Error("A busca no The Met excedeu o tempo limite ou foi cancelada.");
        return null;
      }
    }));

    return records.flatMap((record) => {
      if (!record?.objectID || record.isPublicDomain !== true || !record.primaryImage) return [];
      const objectUrl = record.objectURL ?? record.linkResource;
      if (!objectUrl) return [];
      const context = [
        record.department,
        record.objectName,
        record.culture,
        record.period,
        record.medium,
        record.accessionNumber ? `Nº de acervo: ${record.accessionNumber}` : undefined,
      ].filter(Boolean).join(" · ");
      return [{
        id: `met-${record.objectID}`,
        title: record.title?.trim() || `Objeto ${record.objectID}`,
        thumbnailUrl: record.primaryImageSmall || record.primaryImage,
        originalUrl: record.primaryImage,
        sourcePageUrl: objectUrl,
        description: context || undefined,
        creator: record.artistDisplayName || undefined,
        date: record.objectDate || undefined,
        license: "CC0 · Open Access",
        credit: [record.creditLine, record.repository].filter(Boolean).join(" · ") || "The Metropolitan Museum of Art",
        provider: "The Metropolitan Museum of Art" as const,
        caution: "Imagem de objeto do acervo do museu, não necessariamente produzida no período histórico investigado. Confirme a identificação, datação, contexto arqueológico e relação com a afirmação antes de tratá-la como evidência.",
      }];
    }).slice(0, Math.min(12, Math.max(1, Math.floor(options.limit ?? 6))));
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new Error("A busca no The Met excedeu o tempo limite ou foi cancelada.");
    }
    throw error instanceof Error ? error : new Error("Não foi possível consultar o catálogo do The Met.");
  } finally {
    clearTimeout(timer);
    options.signal?.removeEventListener("abort", abort);
  }
}

interface ArticRecord {
  id?: number;
  title?: string;
  artist_title?: string;
  date_display?: string;
  medium_display?: string;
  department_title?: string;
  image_id?: string | null;
  is_public_domain?: boolean;
  thumbnail?: { alt_text?: string | null };
}

/**
 * Searches the Art Institute of Chicago's public API and returns only works
 * marked public domain with a usable IIIF image identifier and object record.
 */
async function searchArtInstituteImages(
  query: string,
  options: { limit?: number; signal?: AbortSignal } = {},
): Promise<HistoricalImageResult[]> {
  const clean = query.trim().replace(/\\s+/g, " ");
  if (clean.length < 3) throw new Error("A busca de imagens precisa ter pelo menos 3 caracteres.");
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  const abort = () => controller.abort();
  options.signal?.addEventListener("abort", abort, { once: true });
  try {
    const params = new URLSearchParams({
      q: clean,
      limit: String(Math.min(12, Math.max(1, Math.floor(options.limit ?? 6)))),
      fields: "id,title,artist_title,date_display,medium_display,department_title,image_id,is_public_domain,thumbnail",
    });
    const response = await fetch(`https://api.artic.edu/api/v1/artworks/search?${params}`, {
      headers: { Accept: "application/json" }, signal: controller.signal,
    });
    if (!response.ok) throw new Error(`Art Institute of Chicago respondeu HTTP ${response.status}.`);
    const payload = await response.json() as { data?: ArticRecord[] };
    return (payload.data ?? []).flatMap((record) => {
      if (!record.id || !record.image_id || record.is_public_domain !== true) return [];
      const objectUrl = `https://www.artic.edu/artworks/${record.id}`;
      return [{
        id: `aic-${record.id}`,
        title: record.title || `Obra ${record.id}`,
        thumbnailUrl: `https://www.artic.edu/iiif/2/${record.image_id}/full/843,/0/default.jpg`,
        originalUrl: `https://www.artic.edu/iiif/2/${record.image_id}/full/1686,/0/default.jpg`,
        sourcePageUrl: objectUrl,
        description: [record.department_title, record.medium_display, record.thumbnail?.alt_text].filter(Boolean).join(" · ") || undefined,
        creator: record.artist_title || undefined,
        date: record.date_display || undefined,
        license: "Public Domain · verificar registro institucional",
        credit: "Art Institute of Chicago",
        provider: "Art Institute of Chicago" as const,
        caution: "Registro de coleção institucional com imagem marcada como domínio público. Confirme a identificação, contexto, datação e relação com a afirmação; a imagem não autentica sozinha a interpretação histórica.",
      }];
    });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new Error("A busca no Art Institute of Chicago excedeu o tempo limite ou foi cancelada.");
    }
    throw error instanceof Error ? error : new Error("Não foi possível consultar o Art Institute of Chicago.");
  } finally {
    clearTimeout(timer);
    options.signal?.removeEventListener("abort", abort);
  }
}

/**
 * Queries independent image catalogs in parallel and tolerates partial outages.
 * Results remain discovery leads; catalog metadata and images are not automatic
 * verification of historical claims.
 */
export async function searchHistoricalImages(
  query: string,
  options: { limit?: number; signal?: AbortSignal } = {},
): Promise<HistoricalImageResult[]> {
  const clean = query.trim().replace(/\s+/g, " ");
  if (clean.length < 3) throw new Error("A busca de imagens precisa ter pelo menos 3 caracteres.");
  const settled = await Promise.allSettled([
    searchCommonsImages(clean, options),
    searchMetMuseumImages(clean, options),
    searchArtInstituteImages(clean, options),
  ]);
  const results = settled.flatMap((item) => item.status === "fulfilled" ? item.value : []);
  if (results.length === 0 && settled.every((item) => item.status === "rejected")) {
    throw new Error("Os catálogos de imagens estão indisponíveis no momento. Tente novamente mais tarde.");
  }
  const unique = new Map<string, HistoricalImageResult>();
  for (const item of results) unique.set(item.id, item);
  return [...unique.values()].slice(0, Math.min(18, Math.max(1, Math.floor(options.limit ?? 8))));
}

