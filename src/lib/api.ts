import { seed } from "@/content/seed";
import type { Content } from "@/content/types";

/**
 * The only door between the site and its data. Components never touch storage directly, so this
 * local implementation can be replaced by a Supabase one (through Lovable) without changing them:
 * write an object with these four methods and export it as `api`.
 */
export interface ContentApi {
  load(): Promise<Content>;
  save<K extends keyof Content>(key: K, value: Content[K]): Promise<void>;
  reset(): Promise<void>;
  /** Called when another tab or frame changes the content. Returns an unsubscribe function. */
  subscribe(onChange: (content: Content) => void): () => void;
}

const PREFIX = "abanaziri:content:v1:";
/** Small artificial latency, so loading states can be seen and tested. */
const LATENCY_MS = 450;
const keys = Object.keys(seed) as (keyof Content)[];

function readAll(): Content {
  const content: Content = { ...seed };
  const merge = <K extends keyof Content>(key: K) => {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      if (raw) content[key] = JSON.parse(raw) as Content[K];
    } catch {
      // Unreadable storage (private mode, corrupted value): keep the seed for this key.
    }
  };
  keys.forEach(merge);
  return content;
}

const localApi: ContentApi = {
  async load() {
    await new Promise((resolve) => setTimeout(resolve, LATENCY_MS));
    return readAll();
  },
  async save(key, value) {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch {
      // Storage full or blocked: the change still lives in memory for this visit.
    }
  },
  async reset() {
    keys.forEach((key) => localStorage.removeItem(PREFIX + key));
  },
  subscribe(onChange) {
    const listener = (e: StorageEvent) => {
      if (e.key?.startsWith(PREFIX)) onChange(readAll());
    };
    window.addEventListener("storage", listener);
    return () => window.removeEventListener("storage", listener);
  },
};

export const api: ContentApi = localApi;
