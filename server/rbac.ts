/**
 * Who may do what. Pure functions, shared by every admin server function and by the tests.
 * The admin UI hides what a role cannot do, but THIS is what enforces it.
 */
export const ROLES = [
  "legal_representative",
  "deputy_representative",
  "secretary",
  "treasurer",
  "prayer_leader",
  "advisor",
  "media_editor",
] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_INFO: Record<Role, { label: string; description: string }> = {
  legal_representative: { label: "Legal Representative", description: "Full access" },
  deputy_representative: {
    label: "Deputy Representative",
    description: "Members and their wellbeing",
  },
  secretary: { label: "Secretary", description: "Content, assemblies and applications" },
  treasurer: { label: "Treasurer", description: "Giving and contributions" },
  prayer_leader: {
    label: "Prayer Leader",
    description: "The Prayer Wall, private prayers included",
  },
  advisor: { label: "Advisor", description: "Read-only" },
  media_editor: { label: "Media editor", description: "Gallery, testimonies and homepage media" },
};

/** Every area of the admin. One area = one screen (or one kind of record). */
export const AREAS = [
  "overview",
  "homepage",
  "constellation",
  "prayers",
  "privatePrayers",
  "words",
  "testimonies",
  "programmes",
  "ministries",
  "events",
  "gallery",
  "media",
  "giving",
  "contributions",
  "members",
  "welfare",
  "applications",
  "leadership",
  "assemblies",
  "messages",
  "newsletter",
  "translations",
  "settings",
  "users",
  "audit",
] as const;
export type Area = (typeof AREAS)[number];

const CONTENT: Area[] = [
  "homepage",
  "words",
  "programmes",
  "ministries",
  "events",
  "leadership",
  "translations",
  "settings",
  "messages",
  "newsletter",
  "media",
];

const WRITE: Record<Role, readonly Area[] | "all"> = {
  legal_representative: "all",
  secretary: [...CONTENT, "assemblies", "applications"],
  treasurer: ["giving", "contributions"],
  prayer_leader: ["prayers", "privatePrayers"],
  media_editor: ["gallery", "testimonies", "homepage", "media", "constellation"],
  deputy_representative: ["members", "welfare", "contributions"],
  advisor: [],
};

/** Areas only some roles may even read. Everything else is readable by any admin role. */
const RESTRICTED_READ: Partial<Record<Area, readonly Role[]>> = {
  welfare: ["deputy_representative", "legal_representative"],
  privatePrayers: ["prayer_leader", "legal_representative"],
  users: ["legal_representative", "advisor"],
  audit: ["legal_representative", "advisor"],
};

export function isRole(value: string): value is Role {
  return (ROLES as readonly string[]).includes(value);
}

export function canWrite(roles: readonly Role[], area: Area): boolean {
  return roles.some((r) => {
    const allowed = WRITE[r];
    return allowed === "all" || allowed.includes(area);
  });
}

export function canRead(roles: readonly Role[], area: Area): boolean {
  if (roles.length === 0) return false;
  const only = RESTRICTED_READ[area];
  if (only) return roles.some((r) => only.includes(r));
  return true;
}

export type Access = "write" | "read";

export class ForbiddenError extends Error {
  readonly status = 403;
  constructor(area: Area, access: Access) {
    super(`Your role does not allow ${access === "write" ? "changing" : "seeing"} ${area}.`);
    this.name = "ForbiddenError";
  }
}

export class UnauthorizedError extends Error {
  readonly status = 401;
  constructor() {
    super("Please sign in again.");
    this.name = "UnauthorizedError";
  }
}

export function assertAccess(roles: readonly Role[], area: Area, access: Access) {
  const ok = access === "write" ? canWrite(roles, area) : canRead(roles, area);
  if (!ok) throw new ForbiddenError(area, access);
}

/** What the admin UI needs to know: per area, can this person read / write it. */
export function permissionsFor(roles: readonly Role[]) {
  return Object.fromEntries(
    AREAS.map((a) => [a, { read: canRead(roles, a), write: canWrite(roles, a) }]),
  ) as Record<Area, { read: boolean; write: boolean }>;
}
