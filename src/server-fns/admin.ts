import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import * as admin from "@server/admin";
import { getViewer } from "@server/auth";
import { permissionsFor } from "@server/rbac";
import { adminCtx, ctx } from "./ctx";
import type { ViewerInfo } from "./content";

/** Who is signed in (or null). The admin page asks this first. */
export const sessionFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<ViewerInfo | null> => {
    const c = await ctx();
    const viewer = await getViewer(c.headers);
    if (!viewer || viewer.roles.length === 0) return null;
    return { ...viewer, permissions: permissionsFor(viewer.roles) };
  },
);

export const moveApplicationFn = createServerFn({ method: "POST" })
  .validator((i: unknown) => admin.moveApplicationInput.parse(i))
  .handler(async ({ data }) => {
    const c = await adminCtx("applications");
    return admin.moveApplication(c.db, c.viewer, data, c.ip);
  });

export const inviteUserFn = createServerFn({ method: "POST" })
  .validator((i: unknown) => admin.inviteInput.parse(i))
  .handler(async ({ data }) => {
    const c = await adminCtx("users");
    return admin.inviteUser(c.db, c.viewer, data, c.ip);
  });

export const updateUserFn = createServerFn({ method: "POST" })
  .validator((i: unknown) => admin.rolesInput.parse(i))
  .handler(async ({ data }) => {
    const c = await adminCtx("users");
    return admin.updateUser(c.db, c.viewer, data, c.ip);
  });

export const replyFn = createServerFn({ method: "POST" })
  .validator((i: unknown) => admin.replyInput.parse(i))
  .handler(async ({ data }) => {
    const c = await adminCtx("messages");
    return admin.replyToMessage(c.db, c.viewer, data, c.ip);
  });

export const newsletterFn = createServerFn({ method: "POST" })
  .validator((i: unknown) => admin.newsletterInput.parse(i))
  .handler(async ({ data }) => {
    const c = await adminCtx("newsletter");
    return admin.sendNewsletter(c.db, c.viewer, data, c.ip);
  });

const idInput = z.object({ id: z.string().max(80) });

export const assemblyInvitationsFn = createServerFn({ method: "POST" })
  .validator((i: unknown) => idInput.parse(i))
  .handler(async ({ data }) => {
    const c = await adminCtx("assemblies");
    return admin.sendAssemblyInvitations(c.db, c.viewer, data.id, c.ip);
  });

export const eventReminderFn = createServerFn({ method: "POST" })
  .validator((i: unknown) => idInput.parse(i))
  .handler(async ({ data }) => {
    const c = await adminCtx("events");
    return admin.sendEventReminder(c.db, c.viewer, data.id, c.ip);
  });

const exportInput = z.object({
  kind: z.enum(["members", "donations", "subscribers", "rsvps", "contributions", "audit"]),
  eventId: z.string().max(80).optional(),
});

export const exportFn = createServerFn({ method: "POST" })
  .validator((i: unknown) => exportInput.parse(i))
  .handler(async ({ data }) => {
    const c = await adminCtx();
    return admin.exportCsv(
      c.db,
      c.viewer,
      data.kind,
      data.eventId ? { eventId: data.eventId } : {},
      c.ip,
    );
  });

export const auditFn = createServerFn({ method: "GET" })
  .validator((i: unknown) => z.object({ page: z.number().int().min(0).max(10000) }).parse(i))
  .handler(async ({ data }) => {
    const c = await adminCtx("audit", "read");
    return admin.auditPage(c.db, data.page);
  });

export const overviewFn = createServerFn({ method: "GET" }).handler(async () => {
  const c = await adminCtx("overview", "read");
  return admin.overviewStats(c.db, c.viewer.roles);
});
