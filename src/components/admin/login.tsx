import { Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { CrossGrid } from "@/components/patterns/cross-grid";
import { Logo } from "@/components/site/logo";
import { btnClass, fieldClass } from "@/components/site/ui";
import { requestPasswordReset, resetPassword, signIn } from "@/lib/auth-client";

function Frame({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main
      id="main"
      className="bg-deep text-ivory relative isolate grid min-h-svh place-content-center justify-items-center gap-8 overflow-hidden p-4"
    >
      <div className="absolute inset-0 -z-10 opacity-30">
        <CrossGrid />
      </div>
      <Logo tone="gold" className="w-56 md:w-64" />
      <div className="text-deep w-full max-w-md rounded-[2.5rem] bg-white p-7 md:p-10">
        <h1 className="display-2 text-center">{title}</h1>
        {children}
      </div>
    </main>
  );
}

const label = "mb-1.5 block font-medium";

/** Real sign-in (Better Auth). There is no sign-up: people are invited from Users & Roles. */
export function AdminLogin({ onLogin }: { onLogin: () => void }) {
  const [mode, setMode] = useState<"in" | "forgot" | "sent">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (mode === "in") {
        await signIn(email.trim(), password);
        onLogin();
      } else {
        await requestPasswordReset(email.trim());
        setMode("sent");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Please try again.");
    } finally {
      setBusy(false);
    }
  };

  if (mode === "sent")
    return (
      <Frame title="Check your email">
        <p role="status" className="mt-3 text-center text-[#47605f]">
          If {email} has an admin account, a link to choose a new password is on its way. It works
          once, for 24 hours.
        </p>
        <button
          type="button"
          onClick={() => setMode("in")}
          className={btnClass("gold", "mt-7 w-full")}
        >
          Back to sign in
        </button>
      </Frame>
    );

  return (
    <Frame title={mode === "in" ? "Welcome back" : "Forgot your password?"}>
      <form onSubmit={(e) => void submit(e)} className="mt-6 grid gap-4" aria-busy={busy}>
        <label>
          <span className={label}>Email</span>
          <input
            type="email"
            required
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={fieldClass}
          />
        </label>
        {mode === "in" && (
          <label>
            <span className={label}>Password</span>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={fieldClass}
            />
          </label>
        )}
        {error && (
          <p role="alert" className="text-destructive font-medium">
            {error}
          </p>
        )}
        <button type="submit" disabled={busy} className={btnClass("gold", "mt-2 w-full")}>
          {busy ? "Please wait…" : mode === "in" ? "Sign in" : "Email me a link"}
        </button>
      </form>
      <div className="mt-4 flex flex-wrap justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            setError("");
            setMode(mode === "in" ? "forgot" : "in");
          }}
          className="inline-flex min-h-11 items-center font-medium underline underline-offset-4"
        >
          {mode === "in" ? "Forgot your password?" : "Back to sign in"}
        </button>
        <Link
          to="/"
          className="inline-flex min-h-11 items-center font-medium underline underline-offset-4"
        >
          Back to the website
        </Link>
      </div>
    </Frame>
  );
}

/** The page the invitation and "forgot password" emails open. */
export function ResetPasswordPage({ token, failed }: { token: string; failed: boolean }) {
  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const [error, setError] = useState(failed ? "This link has expired or was already used." : "");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (password.length < 10) return setError("Use at least 10 characters.");
    if (password !== again) return setError("The two passwords are different.");
    setBusy(true);
    try {
      await resetPassword(token, password);
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Please ask for a new link.");
    } finally {
      setBusy(false);
    }
  };
  if (done)
    return (
      <Frame title="Your password is set">
        <Link to="/admin" className={btnClass("gold", "mt-7 w-full")}>
          Sign in
        </Link>
      </Frame>
    );
  return (
    <Frame title="Choose your password">
      <form onSubmit={(e) => void submit(e)} className="mt-6 grid gap-4" aria-busy={busy}>
        <label>
          <span className={label}>New password (10 characters or more)</span>
          <input
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={fieldClass}
          />
        </label>
        <label>
          <span className={label}>The same again</span>
          <input
            type="password"
            autoComplete="new-password"
            value={again}
            onChange={(e) => setAgain(e.target.value)}
            className={fieldClass}
          />
        </label>
        {error && (
          <p role="alert" className="text-destructive font-medium">
            {error}
          </p>
        )}
        <button type="submit" disabled={busy || !token} className={btnClass("gold", "mt-2 w-full")}>
          Save my password
        </button>
      </form>
    </Frame>
  );
}
