import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { btnClass, fieldClass } from "@/components/site/ui";
import { useStore } from "@/lib/store";
import { checkoutFn, givingStatusFn } from "@/server-fns/giving";
import { cn } from "@/lib/utils";

export type Frequency = "monthly" | "once";

function Dot({ on }: { on: boolean }) {
  return (
    <span
      className={cn(
        "grid size-6 shrink-0 place-items-center rounded-full border-2",
        on ? "border-white bg-white" : "border-[#0E2F34]/60",
      )}
      aria-hidden
    >
      {on && <span className="bg-deep size-2.5 rounded-full" />}
    </span>
  );
}

const choice = (on: boolean) =>
  cn(
    "flex cursor-pointer items-center transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-gold",
    on ? "bg-deep text-white" : "bg-white text-[#0E2F34]",
  );

interface GiftPanelProps {
  amount: number;
  setAmount: (n: number) => void;
  initialFrequency: Frequency;
  initialFund: string | undefined;
  done: boolean;
  setDone: (done: boolean) => void;
}

export function GiftPanel({
  amount,
  setAmount,
  initialFrequency,
  initialFund,
  done,
  setDone,
}: GiftPanelProps) {
  const { content, addLight, t } = useStore();
  const { tiers, funds } = content.giving;
  const [custom, setCustom] = useState(false);
  const [frequency, setFrequency] = useState<Frequency>(initialFrequency);
  const member = initialFund === "member";
  const [fund, setFund] = useState(
    funds.find((f) => f === initialFund) ?? funds[0] ?? "Where needed most",
  );
  const [checkout, setCheckout] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const status = useQuery({
    queryKey: ["giving-status"],
    queryFn: () => givingStatusFn(),
    staleTime: 300_000,
  });
  const live = status.data?.enabled === true;

  /** Live: off to Stripe Checkout. Prototype (no Stripe keys): a clearly labelled rehearsal. */
  const finish = async () => {
    if (!live) {
      addLight("gift");
      setDone(true);
      return;
    }
    setBusy(true);
    try {
      const { url } = await checkoutFn({
        data: {
          amount,
          frequency: frequency === "monthly" ? "monthly" : "one_time",
          fund,
          name: name.trim(),
          email: email.trim(),
          member,
        },
      });
      window.location.assign(url);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "The payment page could not open.");
      setBusy(false);
    }
  };

  const shell = "bg-deep text-ivory px-5 py-8 sm:px-8 md:px-9 md:py-10";
  const summary = `$${amount}${frequency === "monthly" ? " every month" : ""} for ${fund}`;

  if (done) {
    return (
      <div className={shell} role="status">
        <h1 className="display-2">{t("Thank you")}</h1>
        <p className="lead mt-4">Your light has joined the story.</p>
        <p className="text-ivory/85 mt-4">
          This was a rehearsal: {summary}. No payment was taken, because online giving is not active
          yet.
        </p>
        <button
          type="button"
          onClick={() => {
            setCheckout(false);
            setDone(false);
          }}
          className={btnClass("gold", "mt-8")}
        >
          {t("Back to giving")}
        </button>
      </div>
    );
  }

  if (checkout) {
    return (
      <div className={shell}>
        {!live && (
          <p className="bg-gold text-deep inline-block rounded-full px-4 py-1.5 text-[.9375rem] font-semibold">
            Prototype – payments not active
          </p>
        )}
        <h1 className="display-2 mt-5">
          {member ? "$20 every month: member contribution" : summary}
        </h1>
        <p className="text-ivory/85 mt-3">
          {live
            ? "You will enter your card on Stripe's secure page. We never see or store card numbers."
            : "No card details are asked for and nothing will be charged."}
        </p>
        <label className="mt-6 block">
          <span className="mb-1.5 block font-medium">{t("Your name")} (optional)</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
            className={fieldClass}
          />
        </label>
        <label className="mt-4 block">
          <span className="mb-1.5 block font-medium">
            Email for your receipt{live ? "" : " (optional)"}
          </span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            className={fieldClass}
          />
        </label>
        <div className="mt-8 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setCheckout(false)}
            className="min-h-11 underline underline-offset-4"
          >
            {t("Back")}
          </button>
          <button
            type="button"
            onClick={() => void finish()}
            disabled={busy}
            className={btnClass("gold")}
          >
            {live
              ? busy
                ? "Opening the secure page…"
                : "Continue to secure payment"
              : "Finish the rehearsal"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      className={shell}
      onSubmit={(e) => {
        e.preventDefault();
        if (amount >= 1) setCheckout(true);
      }}
    >
      <h1 className="font-display mb-4 text-2xl font-medium">{t("Choose your gift")}</h1>
      <fieldset>
        <legend className="sr-only">{t("Choose your gift")}</legend>
        <div className="border border-white">
          {tiers.map((tier, i) => {
            const on = !custom && amount === tier.amount;
            return (
              <label
                key={i}
                className={cn(choice(on), "gap-4 p-4", i > 0 && "border-t border-[#0E2F34]/35")}
              >
                <input
                  type="radio"
                  name="amount"
                  className="sr-only"
                  checked={on}
                  onChange={() => {
                    setCustom(false);
                    setAmount(tier.amount);
                  }}
                />
                <Dot on={on} />
                <span className="font-display w-[4.6rem] shrink-0 text-[2.1rem] leading-none font-semibold">
                  ${tier.amount}
                </span>
                <span className="text-[.9375rem] leading-5">{tier.impact}</span>
              </label>
            );
          })}
        </div>
        {custom ? (
          <label className="mt-4 flex items-center gap-3">
            <span className="font-medium">{t("Your amount")} $</span>
            <input
              type="number"
              min={1}
              max={100000}
              required
              autoFocus
              value={amount || ""}
              onChange={(e) => setAmount(Math.max(0, Math.floor(Number(e.target.value))))}
              className={cn(fieldClass, "w-32 text-lg")}
            />
          </label>
        ) : (
          <button
            type="button"
            onClick={() => setCustom(true)}
            className="text-gold-soft mt-2 min-h-11 underline underline-offset-4"
          >
            {t("Enter a custom amount")}
          </button>
        )}
      </fieldset>

      <fieldset className="mt-5">
        <legend className="font-display mb-4 text-2xl font-medium">{t("How often?")}</legend>
        <div className="grid grid-cols-2 border border-white">
          {(["monthly", "once"] as const).map((f) => {
            const on = frequency === f;
            return (
              <label
                key={f}
                className={cn(choice(on), "font-display min-h-14 gap-3 px-4 text-lg font-semibold")}
              >
                <input
                  type="radio"
                  name="frequency"
                  className="sr-only"
                  checked={on}
                  onChange={() => setFrequency(f)}
                />
                <Dot on={on} />
                {f === "monthly" ? t("Monthly") : t("One time")}
              </label>
            );
          })}
        </div>
      </fieldset>

      <label className="mt-6 block">
        <span className="mb-1.5 block font-medium">{t("Where should it go?")}</span>
        <select value={fund} onChange={(e) => setFund(e.target.value)} className={fieldClass}>
          {funds.map((f) => (
            <option key={f}>{f}</option>
          ))}
        </select>
      </label>

      <div className="mt-8 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => {
            setCustom(false);
            setAmount(tiers[0]?.amount ?? 20);
            setFrequency("monthly");
            setFund(funds[0] ?? "");
          }}
          className="min-h-11 underline underline-offset-4"
        >
          {t("Cancel")}
        </button>
        <button type="submit" disabled={amount < 1} className={btnClass("gold", "px-7 text-lg")}>
          {t("Continue to give")}
        </button>
      </div>
    </form>
  );
}
