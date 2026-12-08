import type { Content, ContentKey } from "@/content/types";
import { getContentFn, getLightsFn, saveContentFn, type LoadResult } from "@/server-fns/content";

/**
 * The only door between the site and its data: the PostgreSQL database, reached through TanStack
 * Start server functions. Components never call these directly; they go through the store.
 * (Only theme, language and the "I already prayed" marks still live in the browser.)
 */
export type Change =
  { kind: "object"; value: unknown } | { kind: "list"; upsert: unknown[]; remove: string[] };

export interface ContentApi {
  load(scope: "public" | "admin", lang: "en" | "rw"): Promise<LoadResult>;
  save(key: ContentKey, change: Change): Promise<void>;
  lights(): Promise<number>;
}

export const api: ContentApi = {
  load: (scope, lang) => getContentFn({ data: { scope, lang } }),
  async save(key, change) {
    await saveContentFn({ data: { key: key as never, change } });
  },
  async lights() {
    return (await getLightsFn()).count;
  },
};

/* --------------------------------------------------------------- what changed since saving */

const idOf = (item: unknown): string | null => {
  if (item && typeof item === "object") {
    const o = item as Record<string, unknown>;
    const id = o["id"] ?? o["slug"];
    if (typeof id === "string") return id;
  }
  return null;
};

/**
 * The smallest change that turns `before` into `after`: only the records that differ are sent,
 * so two people editing different records never overwrite each other.
 */
export function diff<K extends ContentKey>(
  key: K,
  before: Content[K],
  after: Content[K],
): Change | null {
  if (key === "translations") {
    const a = before as Record<string, string>;
    const b = after as Record<string, string>;
    const upsert = Object.entries(b)
      .filter(([en, rw]) => a[en] !== rw)
      .map(([en, rw]) => ({ en, rw }));
    const remove = Object.keys(a).filter((en) => !(en in b));
    return upsert.length || remove.length ? { kind: "list", upsert, remove } : null;
  }
  const asList = (v: unknown): unknown[] | null =>
    Array.isArray(v) ? v : key === "media" && v && typeof v === "object" ? Object.values(v) : null;
  const listA = asList(before);
  const listB = asList(after);
  if (listA && listB) {
    const old = new Map(listA.map((x) => [idOf(x), JSON.stringify(x)]));
    const upsert = listB.filter((x) => old.get(idOf(x)) !== JSON.stringify(x));
    const ids = new Set(listB.map(idOf));
    const remove = listA.map(idOf).filter((id): id is string => id !== null && !ids.has(id));
    return upsert.length || remove.length ? { kind: "list", upsert, remove } : null;
  }
  return JSON.stringify(before) === JSON.stringify(after) ? null : { kind: "object", value: after };
}
