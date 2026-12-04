import { btnClass } from "@/components/site/ui";
import { Logo } from "@/components/site/logo";
import { Link } from "@tanstack/react-router";

/** Mock login. No password is asked for, because there are no real accounts yet. */
export function AdminLogin({ onLogin }: { onLogin: () => void }) {
  return (
    <main
      id="main"
      className="bg-deep text-ivory grid min-h-svh place-content-center justify-items-center gap-8 p-4"
    >
      <Logo tone="gold" className="w-56 md:w-64" />
      <div className="text-deep w-full max-w-md rounded-[2.5rem] bg-white p-7 text-center md:p-10">
        <h1 className="display-2">Welcome back</h1>
        <p className="mt-2 text-[#47605f]">
          This is a demo login. There are no accounts yet, so no password is needed.
        </p>
        <button type="button" onClick={onLogin} className={btnClass("gold", "mt-7 w-full")}>
          Open the dashboard
        </button>
        <Link
          to="/"
          className="mt-3 inline-flex min-h-11 items-center font-medium underline underline-offset-4"
        >
          Back to the website
        </Link>
      </div>
    </main>
  );
}
