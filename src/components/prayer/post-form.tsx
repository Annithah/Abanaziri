import { zodResolver } from "@hookform/resolvers/zod";
import { useState, type ComponentProps } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { CrossIcon } from "@/components/patterns/mark";
import { btnClass, Field, fieldClass } from "@/components/site/ui";
import { prayerCategories } from "@/content/prayers";
import { uid, useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

const schema = z.object({
  text: z
    .string()
    .trim()
    .min(5, "Write a few words first")
    .max(500, "Please keep it under 500 characters"),
  name: z.string().trim().max(40, "Please use a shorter name"),
  anonymous: z.boolean(),
  keepPrivate: z.boolean(),
  category: z.string(),
});
type Values = z.infer<typeof schema>;

function Switch({
  label,
  hint,
  ...input
}: { label: string; hint: string } & ComponentProps<"input">) {
  return (
    <label className="flex min-h-11 cursor-pointer items-start gap-3">
      <input {...input} type="checkbox" className="peer sr-only" />
      <span
        className="bg-muted-foreground/45 peer-checked:bg-primary peer-focus-visible:outline-gold after:bg-card relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 after:absolute after:top-0.5 after:left-0.5 after:size-5 after:rounded-full after:transition-transform peer-checked:after:translate-x-5"
        aria-hidden
      />
      <span>
        <span className="block font-medium">{label}</span>
        <span className="text-muted-foreground block text-[.9375rem]">{hint}</span>
      </span>
    </label>
  );
}

export function PrayerForm() {
  const { update, addLight, t } = useStore();
  const [sent, setSent] = useState<"private" | "pending" | null>(null);
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      text: "",
      name: "",
      anonymous: false,
      keepPrivate: false,
      category: prayerCategories[0] ?? "Other",
    },
  });
  const { errors } = form.formState;
  const category = form.watch("category");
  const anonymous = form.watch("anonymous");
  const length = form.watch("text").length;

  const submit = form.handleSubmit((v) => {
    const status = v.keepPrivate ? "private" : "pending";
    update("prayers", (list) => [
      {
        id: uid(),
        name: v.anonymous || !v.name ? "Anonymous" : v.name,
        category: v.category,
        text: v.text,
        at: "Just now",
        prayed: 0,
        status,
        sample: false,
      },
      ...list,
    ]);
    setSent(status);
    form.reset();
    // Bring the sky into view first, so the visitor sees their own cross arrive.
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => addLight("prayer"), 700);
  });

  if (sent) {
    return (
      <div role="status" className="animate-rise py-10 text-center">
        <CrossIcon className="text-gold size-12" />
        <h2 className="display-2 mt-5">Your light has joined the story.</h2>
        <p className="text-muted-foreground mx-auto mt-3 max-w-md">
          {sent === "private"
            ? "Only the prayer team will read your request."
            : "Someone will read it with care before it appears on the wall."}
        </p>
        <button type="button" onClick={() => setSent(null)} className={btnClass("outline", "mt-7")}>
          {t("Share another prayer")}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={(e) => void submit(e)} noValidate className="grid gap-6">
      <Field label={t("How can we pray for you?")} error={errors.text?.message}>
        <textarea
          {...form.register("text")}
          rows={4}
          maxLength={500}
          aria-invalid={!!errors.text}
          className={cn(fieldClass, "text-lg")}
        />
        <span className="text-muted-foreground block text-right text-sm">{length} / 500</span>
      </Field>
      <fieldset>
        <legend className="mb-2 font-medium">{t("What is it about?")}</legend>
        <div className="flex flex-wrap gap-2">
          {prayerCategories.map((c) => (
            <label
              key={c}
              className={cn(
                "has-focus-visible:outline-gold inline-flex min-h-11 cursor-pointer items-center rounded-full border px-4.5 font-medium transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2",
                category === c
                  ? "bg-primary text-primary-foreground border-transparent"
                  : "border-border hover:border-primary",
              )}
            >
              <input type="radio" value={c} {...form.register("category")} className="sr-only" />
              {t(c)}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-6 sm:grid-cols-2">
        <Field label={`${t("Your name")} (optional)`} error={errors.name?.message}>
          <input
            {...form.register("name")}
            readOnly={anonymous}
            autoComplete="given-name"
            className={cn(fieldClass, anonymous && "opacity-50")}
          />
        </Field>
        <div className="grid content-end gap-3">
          <Switch
            label={t("Post anonymously")}
            hint="Your name is not kept."
            {...form.register("anonymous")}
          />
          <Switch
            label={t("Keep it private")}
            hint="Only the prayer team sees it."
            {...form.register("keepPrivate")}
          />
        </div>
      </div>
      <button type="submit" className={btnClass("primary", "justify-self-start px-8")}>
        {t("Send my prayer")}
      </button>
    </form>
  );
}
