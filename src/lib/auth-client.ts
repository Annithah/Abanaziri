/** The few Better Auth calls the admin makes, as plain same-origin fetches (no extra library). */
async function post(path: string, body: unknown): Promise<void> {
  const res = await fetch(`/api/auth${path}`, {
    method: "POST",
    credentials: "same-origin",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    let message = "Something went wrong. Please try again.";
    try {
      const data = (await res.json()) as { message?: string; code?: string };
      if (res.status === 401 || data.code === "INVALID_EMAIL_OR_PASSWORD")
        message = "That email and password do not match.";
      else if (data.message) message = data.message;
    } catch {
      // keep the generic message
    }
    throw new Error(message);
  }
}

export const signIn = (email: string, password: string) =>
  post("/sign-in/email", { email, password, rememberMe: true });
export const signOut = () => post("/sign-out", {});
export const requestPasswordReset = (email: string) =>
  post("/request-password-reset", { email, redirectTo: `${location.origin}/admin/reset-password` });
export const resetPassword = (token: string, newPassword: string) =>
  post("/reset-password", { token, newPassword });
