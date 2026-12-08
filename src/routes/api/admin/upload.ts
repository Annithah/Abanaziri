import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { toMediaInfo } from "@server/content/load";
import { requireViewer } from "@server/auth";
import { getDb } from "@server/db";
import { mediaAssets } from "@server/db/schema";
import { audit, RateLimitError, rateLimit } from "@server/guard";
import { assertAccess, type Area } from "@server/rbac";
import { storeUpload, UploadError, type UploadKind } from "@server/storage";

/** What each upload is for decides who may send it, what kinds of file are accepted, and privacy. */
const PURPOSES: Record<
  string,
  { area: Area; allow: UploadKind[]; private: boolean; section: string }
> = {
  gallery: { area: "gallery", allow: ["image"], private: false, section: "gallery" },
  media: { area: "media", allow: ["image"], private: false, section: "uploads" },
  poster: { area: "homepage", allow: ["image"], private: false, section: "hero" },
  video: { area: "homepage", allow: ["video"], private: false, section: "hero" },
  testimony: { area: "testimonies", allow: ["audio"], private: false, section: "testimonies" },
  word: { area: "words", allow: ["audio"], private: false, section: "words" },
  minutes: { area: "assemblies", allow: ["document"], private: true, section: "minutes" },
};

const fields = z.object({
  purpose: z.enum(Object.keys(PURPOSES) as [string, ...string[]]),
  alt: z.string().max(400).default(""),
  peaks: z
    .string()
    .max(4000)
    .optional()
    .transform((v) => (v ? z.array(z.number().min(0).max(1)).max(240).parse(JSON.parse(v)) : null)),
  seconds: z.coerce.number().int().min(0).max(36000).optional(),
});

/** Multipart upload from the admin (field "file"). Returns the new media library entry. */
export const Route = createFileRoute("/api/admin/upload")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          // Same-origin only: the admin page itself, never another site.
          const origin = request.headers.get("origin");
          if (origin && origin !== new URL(request.url).origin)
            return Response.json({ message: "Forbidden" }, { status: 403 });
          const viewer = await requireViewer(request.headers);
          const db = await getDb();
          await rateLimit(db, `upload:${viewer.id}`, 120, 3600);
          const form = await request.formData();
          const meta = fields.parse({
            purpose: form.get("purpose"),
            alt: form.get("alt") ?? undefined,
            peaks: form.get("peaks") ?? undefined,
            seconds: form.get("seconds") ?? undefined,
          });
          const purpose = PURPOSES[meta.purpose];
          if (!purpose) throw new UploadError("Unknown upload purpose");
          assertAccess(viewer.roles, purpose.area, "write");
          const file = form.get("file");
          if (!(file instanceof File)) throw new UploadError("Choose a file first.");
          const stored = await storeUpload(Buffer.from(await file.arrayBuffer()), {
            allow: purpose.allow,
            private: purpose.private,
          });
          const name = file.name
            .replace(/\.[^.]+$/, "")
            .replace(/[^\w-]+/g, "-")
            .slice(0, 40)
            .toLowerCase();
          const [row] = await db
            .insert(mediaAssets)
            .values({
              slug: `${purpose.section}-${name || "file"}-${crypto.randomUUID().slice(0, 8)}`,
              kind: stored.kind,
              url: stored.url,
              urlSmall: stored.urlSmall,
              storageKey: stored.key,
              mime: stored.mime,
              bytes: stored.bytes,
              width: stored.width,
              height: stored.height,
              section: purpose.section,
              altEn: meta.alt,
              private: purpose.private,
              peaks: meta.peaks,
              durationSec: meta.seconds ?? null,
              uploadedBy: viewer.id,
            })
            .returning();
          if (!row) throw new Error("Upload not saved");
          await audit(db, viewer, "upload", "media", row.slug, {
            purpose: meta.purpose,
            kind: stored.kind,
            bytes: stored.bytes,
          });
          return Response.json(toMediaInfo(row));
        } catch (error) {
          const status =
            error instanceof RateLimitError
              ? 429
              : error &&
                  typeof error === "object" &&
                  "status" in error &&
                  typeof error.status === "number"
                ? error.status
                : error instanceof z.ZodError
                  ? 400
                  : 500;
          if (status === 500) console.error("[upload]", error);
          const message =
            status === 500
              ? "The upload failed. Please try again."
              : error instanceof Error
                ? error.message
                : "Upload refused";
          return Response.json({ message }, { status });
        }
      },
    },
  },
});
