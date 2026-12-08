import { eq } from "drizzle-orm";
import type { Db } from "./db";
import { lights, siteSettings } from "./db/schema";

export type LightSource = "prayer" | "gift" | "membership" | "rsvp" | "manual";

/** The admin switches map to sources ("member" covers membership requests). */
const SWITCH: Record<LightSource, "prayer" | "gift" | "member" | "rsvp" | null> = {
  prayer: "prayer",
  gift: "gift",
  membership: "member",
  rsvp: "rsvp",
  manual: null,
};

/** Adds one light to the constellation, if the admin has that source switched on. */
export async function addLight(db: Db, source: LightSource, refId?: string): Promise<boolean> {
  const [settings] = await db
    .select({ sources: siteSettings.lightSources })
    .from(siteSettings)
    .where(eq(siteSettings.id, "site"));
  const key = SWITCH[source];
  if (key && settings && !settings.sources[key]) return false;
  await db.insert(lights).values({ source, refId: refId ?? null });
  return true;
}
