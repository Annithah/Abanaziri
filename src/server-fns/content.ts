import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { Content, ContentKey } from "@/content/types";
import { getViewer } from "@server/auth";
import { lightsCount, loadContent } from "@server/content/load";
import { saveChange } from "@server/content/save";
import { changeSchema } from "@server/content/schemas";
import { permissionsFor, type Area } from "@server/rbac";
import { adminCtx, ctx } from "./ctx";

export interface ViewerInfo {
  id: string;
  name: string;
  email: string;
  roles: string[];
  permissions: Record<Area, { read: boolean; write: boolean }>;
}

export interface LoadResult {
  content: Content;
  viewer: ViewerInfo | null;
}

const loadInput = z.object({
  scope: z.enum(["public", "admin"]),
  lang: z.enum(["en", "rw"]).default("en"),
});

/** The site's content. Admin scope returns what the signed-in person's roles may read. */
export const getContentFn = createServerFn({ method: "GET" })
  .validator((input: unknown) => loadInput.parse(input))
  .handler(async ({ data }): Promise<LoadResult> => {
    const c = await ctx();
    if (data.scope === "admin") {
      const viewer = await getViewer(c.headers);
      if (viewer && viewer.roles.length) {
        const content = await loadContent(c.db, { scope: "admin", roles: viewer.roles });
        return {
          content,
          viewer: { ...viewer, permissions: permissionsFor(viewer.roles) },
        };
      }
    }
    return { content: await loadContent(c.db, { scope: "public", lang: data.lang }), viewer: null };
  });

const keys = [
  "site",
  "home",
  "lights",
  "ministries",
  "programmes",
  "events",
  "albums",
  "gallery",
  "prayers",
  "words",
  "testimonies",
  "leaders",
  "giving",
  "members",
  "welfare",
  "assemblies",
  "messages",
  "subscribers",
  "media",
  "translations",
] as const satisfies readonly ContentKey[];

const saveInput = z.object({ key: z.enum(keys), change: changeSchema });

/** One admin edit. Role, validation and audit are all enforced in saveChange on the server. */
export const saveContentFn = createServerFn({ method: "POST" })
  .validator((input: unknown) => saveInput.parse(input))
  .handler(async ({ data }) => {
    const c = await adminCtx();
    await saveChange({ db: c.db, viewer: c.viewer, ip: c.ip }, data.key, data.change);
    return { ok: true as const };
  });

/** The constellation counter, polled every 30 seconds. */
export const getLightsFn = createServerFn({ method: "GET" }).handler(async () => {
  const c = await ctx();
  return { count: await lightsCount(c.db) };
});
