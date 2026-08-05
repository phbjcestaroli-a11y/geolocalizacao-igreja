import { XMLParser } from "fast-xml-parser";

export type NewsItem = {
  title: string;
  link: string;
  pubDate: string;
  source: string;
};

type CacheEntry = {
  items: NewsItem[];
  expiresAt: number;
};

const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutos
const cache = new Map<string, CacheEntry>();

const parser = new XMLParser({ ignoreAttributes: false });

function stripHtml(value: string): string {
  return value.replace(/<[^>]*>/g, "").trim();
}

export async function fetchNewsForBairro(bairro: string): Promise<NewsItem[]> {
  const cached = cache.get(bairro);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.items;
  }

  const query = encodeURIComponent(`"${bairro}" São Luís Maranhão`);
  const url = `https://news.google.com/rss/search?q=${query}&hl=pt-BR&gl=BR&ceid=BR:pt-BR`;

  const res = await fetch(url, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (compatible; church-geo-app/1.0; +https://localhost)",
    },
    next: { revalidate: 0 },
  });

  if (!res.ok) {
    throw new Error(`Falha ao buscar notícias (status ${res.status})`);
  }

  const xml = await res.text();
  const parsed = parser.parse(xml);
  const rawItems = parsed?.rss?.channel?.item ?? [];
  const itemsArray = Array.isArray(rawItems) ? rawItems : [rawItems];

  const items: NewsItem[] = itemsArray
    .filter(Boolean)
    .slice(0, 8)
    .map((item: Record<string, unknown>) => ({
      title: stripHtml(String(item.title ?? "")),
      link: String(item.link ?? ""),
      pubDate: String(item.pubDate ?? ""),
      source:
        typeof item.source === "object" && item.source !== null
          ? stripHtml(String((item.source as { "#text"?: string })["#text"] ?? ""))
          : stripHtml(String(item.source ?? "")),
    }));

  cache.set(bairro, { items, expiresAt: Date.now() + CACHE_TTL_MS });
  return items;
}
