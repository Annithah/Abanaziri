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
import { LIGHT_EVENT } from "@/components/patterns/constellation";
import { translate, type Lang } from "@/content/i18n";
import { seed } from "@/content/seed";
import type { Content, Lights } from "@/content/types";
import { api } from "./api";

type Theme = "light" | "dark";

interface Store {
  content: Content;
  /** False until the api has answered; grids show skeletons meanwhile. */
  ready: boolean;
  update: <K extends keyof Content>(key: K, change: (value: Content[K]) => Content[K]) => void;
  reset: () => Promise<void>;
  /** Adds a gold cross to the constellation and one to the counter. */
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

export function StoreProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<Content>(seed);
  const [ready, setReady] = useState(false);
  const [lang, setLangState] = useState<Lang>("en");
  const [theme, setTheme] = useState<Theme>("light");
  const latest = useRef(content);

  const replace = useCallback((next: Content) => {
    latest.current = next;
    setContent(next);
  }, []);

  useEffect(() => {
    let live = true;
    void api.load().then((loaded) => {
      if (!live) return;
      replace(loaded);
      setReady(true);
    });
    const stop = api.subscribe(replace);
    return () => {
      live = false;
      stop();
    };
  }, [replace]);

  // The inline head script has already set theme and language, so there is no flash: read it back.
  useEffect(() => {
    setTheme(document.documentElement.classList.contains("dark") ? "dark" : "light");
    if (document.documentElement.lang === "rw") setLangState("rw");
  }, []);

  const update = useCallback<Store["update"]>(
    (key, change) => {
      const value = change(latest.current[key]);
      replace({ ...latest.current, [key]: value });
      void api.save(key, value);
    },
    [replace],
  );

  const addLight = useCallback<Store["addLight"]>(
    (source) => {
      if (!latest.current.lights.sources[source]) return;
      update("lights", (l) => ({
        ...l,
        count: l.count + 1,
        recent: [{ id: uid(), source, at: new Date().toISOString() }, ...l.recent].slice(0, 20),
      }));
      window.dispatchEvent(new Event(LIGHT_EVENT));
    },
    [update],
  );

  const reset = useCallback(async () => {
    await api.reset();
    replace(seed);
  }, [replace]);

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
      ready,
      update,
      reset,
      addLight,
      lang,
      setLang,
      t: (text) => translate(lang, text, content.translations),
      theme,
      toggleTheme,
    }),
    [content, ready, update, reset, addLight, lang, setLang, theme, toggleTheme],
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
var site=JSON.parse(s.getItem("abanaziri:content:v1:site")||"{}");
if(window.top===window&&!s.getItem("abanaziri:visited")&&site.loaderEnabled!==false&&location.pathname.indexOf("/admin")!==0&&location.pathname!=="/display"){d.classList.add("first-visit");s.setItem("abanaziri:visited","1")}}catch(e){}})()`;
