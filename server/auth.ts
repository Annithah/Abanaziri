import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { tanstackStartCookies } from "better-auth/tanstack-start";
import { and, eq, inArray } from "drizzle-orm";
import { getDb, type Db } from "./db";
import { accounts, sessions, userRoles, users, verification } from "./db/schema";
import { env, isProd } from "./env";
import { sendMailSafely } from "./mail";
import { isRole, UnauthorizedError, type Role } from "./rbac";

/**
 * Admin accounts (Better Auth): email + password, sessions stored in Postgres, httpOnly cookies
 * (SameSite=Lax, Secure in production). There is no public sign-up: people are invited by the
 * legal representative and choose their password from the emailed link.
 */
function createAuth(db: Db) {
  const e = env();
  return betterAuth({
    appName: "Abanaziri Admin",
    baseURL: e.APP_URL,
    basePath: "/api/auth",
    // Only used when the variable is missing outside production (env() refuses that in production).
    secret: e.BETTER_AUTH_SECRET ?? "dev-only-secret-change-me-dev-only-secret",
    trustedOrigins: [e.APP_URL],
    database: drizzleAdapter(db, {
      provider: "pg",
      schema: { user: users, session: sessions, account: accounts, verification },
    }),
    emailAndPassword: {
      enabled: true,
      disableSignUp: true,
      minPasswordLength: 10,
      maxPasswordLength: 128,
      resetPasswordTokenExpiresIn: 60 * 60 * 24,
      revokeSessionsOnPasswordReset: true,
      sendResetPassword: async ({ user, url }) => {
        await sendMailSafely({
          to: user.email,
          subject: "Choose your Abanaziri admin password",
          text: `Hello ${user.name},\n\nUse the button below to choose a password for the Abanaziri admin. The link works once, for 24 hours.\n\nIf you did not ask for this, you can ignore this email.`,
          action: { label: "Choose my password", url },
        });
      },
    },
    session: {
      expiresIn: 60 * 60 * 12,
      updateAge: 60 * 60,
    },
    rateLimit: {
      enabled: true,
      window: 60,
      max: 60,
      customRules: {
        "/sign-in/email": { window: 60, max: 8 },
        "/request-password-reset": { window: 300, max: 3 },
        "/forget-password": { window: 300, max: 3 },
      },
    },
    advanced: {
      useSecureCookies: isProd(),
      cookiePrefix: "abanaziri",
      defaultCookieAttributes: { sameSite: "lax", httpOnly: true, secure: isProd() },
      ipAddress: { ipAddressHeaders: ["x-forwarded-for", "x-real-ip"] },
    },
    plugins: [tanstackStartCookies()],
  });
}

export type Auth = ReturnType<typeof createAuth>;

const holder = ((globalThis as { __abanaziriAuth?: { auth?: Auth; db?: Db } }).__abanaziriAuth ??=
  {});

export async function getAuth(): Promise<Auth> {
  const db = await getDb();
  if (!holder.auth || holder.db !== db) {
    holder.auth = createAuth(db);
    holder.db = db;
  }
  return holder.auth;
}

export interface Viewer {
  id: string;
  name: string;
  email: string;
  roles: Role[];
}

export async function rolesOf(db: Db, userId: string): Promise<Role[]> {
  const rows = await db
    .select({ role: userRoles.role })
    .from(userRoles)
    .where(eq(userRoles.userId, userId));
  return rows.map((r) => r.role).filter(isRole);
}

/** The signed-in admin for this request, or null. Disabled accounts count as signed out. */
export async function getViewer(headers: Headers): Promise<Viewer | null> {
  const auth = await getAuth();
  const session = await auth.api.getSession({ headers });
  if (!session) return null;
  const db = await getDb();
  const [row] = await db
    .select({ disabled: users.disabled })
    .from(users)
    .where(eq(users.id, session.user.id));
  if (!row || row.disabled) return null;
  const roles = await rolesOf(db, session.user.id);
  return { id: session.user.id, name: session.user.name, email: session.user.email, roles };
}

export async function requireViewer(headers: Headers): Promise<Viewer> {
  const viewer = await getViewer(headers);
  if (!viewer || viewer.roles.length === 0) throw new UnauthorizedError();
  return viewer;
}

/** Creates an account that can only be entered through a password link (invites, the seed admin). */
export async function createAdminUser(input: {
  email: string;
  name: string;
  roles: Role[];
  password?: string;
  grantedBy?: string;
}): Promise<{ id: string; created: boolean }> {
  const auth = await getAuth();
  const ctx = await auth.$context;
  const db = await getDb();
  const email = input.email.trim().toLowerCase();
  const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, email));
  let userId = existing[0]?.id;
  const created = !userId;
  if (!userId) {
    const user = await ctx.internalAdapter.createUser(
      {
        email,
        name: input.name,
        emailVerified: true,
      },
      { method: "admin" },
    );
    userId = user.id;
    // A random password nobody knows: the invitee sets their own from the emailed link.
    const password = input.password ?? crypto.randomUUID() + crypto.randomUUID();
    await ctx.internalAdapter.createAccount({
      userId,
      providerId: "credential",
      accountId: userId,
      password: await ctx.password.hash(password),
    });
  }
  await setRoles(db, userId, input.roles, input.grantedBy);
  return { id: userId, created };
}

export async function setRoles(db: Db, userId: string, roles: Role[], grantedBy?: string) {
  await db.transaction(async (tx) => {
    const current = await tx
      .select({ role: userRoles.role })
      .from(userRoles)
      .where(eq(userRoles.userId, userId));
    const drop = current.map((c) => c.role).filter((r) => !roles.includes(r));
    if (drop.length)
      await tx
        .delete(userRoles)
        .where(and(eq(userRoles.userId, userId), inArray(userRoles.role, drop)));
    const add = roles.filter((r) => !current.some((c) => c.role === r));
    if (add.length)
      await tx
        .insert(userRoles)
        .values(add.map((role) => ({ userId, role, grantedBy: grantedBy ?? null })));
  });
}

/** Sends the "choose your password" email (invites and forgotten passwords). */
export async function sendPasswordLink(email: string) {
  const auth = await getAuth();
  await auth.api.requestPasswordReset({
    body: { email, redirectTo: `${env().APP_URL}/admin/reset-password` },
  });
}
