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
  provider: "Wikimedia Commons";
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
export async function searchHistoricalImages(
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
