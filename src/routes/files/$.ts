import { createFileRoute } from "@tanstack/react-router";
import { getViewer } from "@server/auth";
import { safeKey, storage } from "@server/storage";

/**
 * Serves uploaded files. Public files have unguessable names (UUIDs); private files (minutes,
 * documents) are only served to a signed-in admin and never cached by shared caches.
 */
export const Route = createFileRoute("/files/$")({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        let key: string;
        try {
          key = safeKey(params._splat ?? "");
        } catch {
          return new Response("Not found", { status: 404 });
        }
        const isPrivate = key.startsWith("private/");
        if (isPrivate) {
          const viewer = await getViewer(request.headers);
          if (!viewer || viewer.roles.length === 0)
            return new Response("Not found", { status: 404 });
        }
        const file = await storage().get(key);
        if (!file) return new Response("Not found", { status: 404 });
        return new Response(new Uint8Array(file.body), {
          headers: {
            "content-type": file.contentType,
            "content-length": String(file.body.length),
            "x-content-type-options": "nosniff",
            "content-disposition": file.contentType === "application/pdf" ? "inline" : "inline",
            "cache-control": isPrivate
              ? "private, no-store"
              : "public, max-age=31536000, immutable",
          },
        });
      },
    },
  },
});
