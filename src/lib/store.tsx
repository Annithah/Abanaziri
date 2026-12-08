import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import { LIGHT_EVENT } from "@/components/patterns/constellation";
import { translate, type Lang } from "@/content/i18n";
import { seed } from "@/content/seed";
import type { Content, ContentKey, Lights } from "@/content/types";
import type { LoadResult, ViewerInfo } from "@/server-fns/content";
import { api, diff } from "./api";

type Theme = "light" | "dark";
export type Scope = "public" | "admin";

interface Store {
  content: Content;
  /** False until the database has answered; grids show skeletons meanwhile. */
  ready: boolean;
  /** The signed-in admin (admin pages only), or null. */
  viewer: ViewerInfo | null;
  /** Changes the content at once on screen and saves it to the database shortly after. */
  update: <K extends ContentKey>(key: K, change: (value: Content[K]) => Content[K]) => void;
  /** Reloads everything from the database. */
  refresh: () => Promise<void>;
  /** Makes a gold cross fly into the constellation. The server records the light itself. */
  addLight: (source: keyof Lights["sources"]) => void;
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (text: string) => string;
  theme: Theme;
  toggleTheme: () => void;
}

const StoreContext = createContext<Store | null>(null);

function remember(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // The preference simply is not kept.
  }
}

export const uid = () => Math.random().toString(36).slice(2, 10);

const SAVE_DELAY_MS = 700;

export function StoreProvider({
  children,
  scope = "public",
}: {
  children: ReactNode;
  scope?: Scope;
}) {
  const queryClient = useQueryClient();
  const [lang, setLangState] = useState<Lang>("en");
  const [theme, setTheme] = useState<Theme>("light");
  const queryKey = useMemo(
    () => ["content", scope, scope === "admin" ? "en" : lang],
    [scope, lang],
  );

  const query = useQuery({
    queryKey,
    queryFn: () => api.load(scope, lang),
    staleTime: 30_000,
    refetchOnWindowFocus: scope === "public",
  });
  // The constellation counter stays live: a new light anywhere shows within 30 seconds.
  const lights = useQuery({
    queryKey: ["lights"],
    queryFn: () => api.lights(),
    refetchInterval: 30_000,
    enabled: query.isSuccess,
  });

  const loaded = query.data?.content;
  const content = useMemo<Content>(() => {
    const base = loaded ?? seed;
    return lights.data !== undefined && lights.data > base.lights.count
      ? { ...base, lights: { ...base.lights, count: lights.data } }
      : base;
  }, [loaded, lights.data]);

  const latest = useRef(content);
  latest.current = content;
  /** What the database last confirmed, per key: the base each diff is computed from. */
  const saved = useRef<Partial<Content>>({});
  const timers = useRef<Partial<Record<ContentKey, ReturnType<typeof setTimeout>>>>({});

  useEffect(() => {
    if (loaded) saved.current = { ...loaded };
  }, [loaded]);

  const flush = useCallback(
    async (key: ContentKey) => {
      const before = saved.current[key];
      const after = latest.current[key];
      if (before === undefined) return;
      const change = diff(key, before as never, after as never);
      if (!change) return;
      saved.current = { ...saved.current, [key]: after };
      try {
        await api.save(key, change);
      } catch (error) {
        saved.current = { ...saved.current, [key]: before };
        toast.error(error instanceof Error ? error.message : "That change could not be saved.");
        await queryClient.invalidateQueries({ queryKey });
      }
    },
    [queryClient, queryKey],
  );

  const update = useCallback<Store["update"]>(
    (key, change) => {
      const value = change(latest.current[key]);
      const next = { ...latest.current, [key]: value };
      latest.current = next;
      queryClient.setQueryData<LoadResult>(queryKey, (old) =>
        old ? { ...old, content: next } : old,
      );
      const timer = timers.current[key];
      if (timer) clearTimeout(timer);
      timers.current[key] = setTimeout(() => void flush(key), SAVE_DELAY_MS);
    },
    [flush, queryClient, queryKey],
  );

  // Save anything still waiting when the page is closed or the provider goes away.
  useEffect(() => {
    const pending = timers.current;
    const flushAll = () => {
      for (const key of Object.keys(pending) as ContentKey[]) {
        const timer = pending[key];
        if (timer) {
          clearTimeout(timer);
          delete pending[key];
          void flush(key);
        }
      }
    };
    window.addEventListener("pagehide", flushAll);
    return () => {
      window.removeEventListener("pagehide", flushAll);
      flushAll();
    };
  }, [flush]);

  const refresh = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: ["content"] });
    await queryClient.invalidateQueries({ queryKey: ["lights"] });
  }, [queryClient]);

  const addLight = useCallback<Store["addLight"]>(
    (source) => {
      if (!latest.current.lights.sources[source]) return;
      queryClient.setQueryData<number>(["lights"], (n) => (n ?? latest.current.lights.count) + 1);
      window.dispatchEvent(new Event(LIGHT_EVENT));
    },
    [queryClient],
  );

  // The inline head script has already set theme and language, so there is no flash: read it back.
  useEffect(() => {
    setTheme(document.documentElement.classList.contains("dark") ? "dark" : "light");
    if (document.documentElement.lang === "rw") setLangState("rw");
  }, []);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    document.documentElement.lang = next;
    remember("abanaziri:lang", next);
  }, []);

  const toggleTheme = useCallback(() => {
    const next = document.documentElement.classList.contains("dark") ? "light" : "dark";
    document.documentElement.classList.toggle("dark", next === "dark");
    remember("abanaziri:theme", next);
    setTheme(next);
  }, []);

  const value = useMemo<Store>(
    () => ({
      content,
      ready: query.isSuccess,
      viewer: query.data?.viewer ?? null,
      update,
      refresh,
      addLight,
      lang,
      setLang,
      t: (text) => translate(lang, text, content.translations),
      theme,
      toggleTheme,
    }),
    [
      content,
      query.isSuccess,
      query.data,
      update,
      refresh,
      addLight,
      lang,
      setLang,
      theme,
      toggleTheme,
    ],
  );
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useStore must be used inside <StoreProvider>");
  return store;
}

/** Runs in <head> before paint: theme, language, first-visit loader, and the "js" flag. */
export const headScript = `(function(){var d=document.documentElement,s;d.classList.add("js");try{s=localStorage;
var t=s.getItem("abanaziri:theme");if(t==="dark"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))d.classList.add("dark");
if(s.getItem("abanaziri:lang")==="rw")d.lang="rw";
if(window.top===window&&!s.getItem("abanaziri:visited")&&s.getItem("abanaziri:loader")!=="off"&&location.pathname.indexOf("/admin")!==0&&location.pathname!=="/display"){d.classList.add("first-visit");s.setItem("abanaziri:visited","1")}}catch(e){}})()`;
