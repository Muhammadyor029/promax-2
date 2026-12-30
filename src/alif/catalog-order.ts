type CatalogKey = number | string;
type CatalogOrder = { letters: number[]; games: number[]; mathTopics: string[] };

function isIdList(value: unknown): value is number[] {
  return Array.isArray(value) && value.length <= 128 &&
    value.every((id) => Number.isSafeInteger(id) && id > 0) &&
    new Set(value).size === value.length;
}

let catalog: CatalogOrder = { letters: [], games: [], mathTopics: [] };

export async function loadCatalogOrder(configuredUrl: string | undefined) {
  if (!configuredUrl) return;
  try {
    const url = new URL(configuredUrl, globalThis.location?.href);
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) return;
    const response = await fetch(url, {
      credentials: 'omit',
      redirect: 'error',
      cache: 'no-cache',
      referrerPolicy: 'no-referrer',
      signal: AbortSignal.timeout(450)
    });
    if (!response.ok) return;

    const body = await response.json();
    if (body?.version !== 1 || !isIdList(body.letters) || !isIdList(body.games)) return;
    const topics = body.mathTopics;
    if (!Array.isArray(topics) || topics.length > 32 ||
        !topics.every((id) => typeof id === 'string' && /^[a-z][a-z0-9-]{0,31}$/.test(id)) ||
        new Set(topics).size !== topics.length) return;

    catalog = { letters: body.letters, games: body.games, mathTopics: topics };
  } catch { return; }
}

export function orderCatalog<T>(items: T[], section: keyof CatalogOrder, key: (item: T) => CatalogKey): T[] {
  const order: CatalogKey[] = catalog[section];
  if (!order.length) return items;
  const ranks = new Map(order.map((id, index) => [id, index]));
  return [...items].sort((a, b) => (ranks.get(key(a)) ?? ranks.size) - (ranks.get(key(b)) ?? ranks.size));
}
