import { useState } from "react";
import { Constellation } from "@/components/patterns/constellation";
import { CrossGrid } from "@/components/patterns/cross-grid";
import { Logo } from "@/components/site/logo";
import { Btn, btnClass } from "@/components/site/ui";

/** Mock login: any code opens the demo. No password is asked for, because there is no real account. */
export function AdminLogin({ onLogin }: { onLogin: () => void }) {
  const [step, setStep] = useState<1 | 2>(1);
  const [error, setError] = useState("");
  return (
    <main
      id="main"
      className="bg-deep text-ivory relative isolate grid min-h-svh place-items-center overflow-hidden p-4"
    >
      <div className="text-gold-soft absolute inset-0 -z-20">
        <CrossGrid />
      </div>
      <div className="absolute inset-0 -z-10">
        <Constellation edge="all" />
      </div>
      <div className="text-deep w-full max-w-md rounded-[2.5rem] border border-white/60 bg-white/94 p-7 backdrop-blur-xl md:p-10">
        <Logo tone="teal" className="mx-auto w-48" />
        <h1 className="display-2 mt-6 text-center">Welcome back</h1>
        <p className="mt-2 text-center text-[#4b6266]">
          Prototype login. There are no real accounts yet, so no password is needed.
        </p>
        {step === 1 ? (
          <button
            type="button"
            onClick={() => setStep(2)}
            className={btnClass("deep", "mt-7 w-full")}
          >
            Continue as demo editor
          </button>
        ) : (
          <form
            noValidate
            className="animate-rise mt-7"
            onSubmit={(e) => {
              e.preventDefault();
              const code = String(new FormData(e.currentTarget).get("code") ?? "");
              if (/^\d{6}$/.test(code)) onLogin();
              else setError("Type any six digits, for example 123456.");
            }}
          >
            <label className="block font-medium">
              Second step: type any six digits
              <input
                name="code"
                inputMode="numeric"
                autoComplete="off"
                maxLength={6}
                autoFocus
                aria-invalid={!!error}
                aria-describedby="code-error"
                className="mt-2 w-full rounded-2xl border border-[#8fa6a9] bg-white px-4 py-3 text-center text-2xl tracking-[.4em]"
              />
            </label>
            <p id="code-error" role="alert" className="mt-1 min-h-5 text-sm text-[#a3301f]">
              {error}
            </p>
            <button type="submit" className={btnClass("gold", "mt-2 w-full")}>
              Open the dashboard
            </button>
          </form>
        )}
        <div className="mt-4 text-center">
          <Btn
            to="/"
            variant="outline"
            className="text-deep w-full border-[#0e2f34]/30 hover:bg-[#eef6f7]"
          >
            Back to the website
          </Btn>
        </div>
      </div>
    </main>
  );
}
