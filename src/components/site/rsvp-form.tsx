import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { CrossIcon } from "@/components/patterns/mark";
import type { MinistryEvent } from "@/content/types";
import { uid, useStore } from "@/lib/store";
import { btnClass, Field, fieldClass } from "./ui";

const schema = z.object({
  name: z.string().trim().min(2, "Please tell us your name"),
  email: z.string().email("Please enter a valid email"),
  guests: z
    .number({ message: "Please enter a number" })
    .int()
    .min(1, "At least 1")
    .max(20, "For more than 20, please call us"),
});
type Values = z.infer<typeof schema>;

export function RsvpForm({ event }: { event: MinistryEvent }) {
  const { update, addLight, t } = useStore();
  const [done, setDone] = useState("");
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", guests: 1 },
  });
  const { errors } = form.formState;
  const submit = form.handleSubmit((v) => {
    update("events", (list) =>
      list.map((e) => (e.id === event.id ? { ...e, rsvps: [{ id: uid(), ...v }, ...e.rsvps] } : e)),
    );
    addLight("rsvp");
    setDone(v.name);
  });

  if (done) {
    return (
      <div role="status" className="animate-rise py-8 text-center">
        <CrossIcon className="text-gold size-10" />
        <h3 className="display-3 mt-4">See you there, {done}.</h3>
        <p className="text-muted-foreground mt-2">
          {event.date
            ? "Your place is saved."
            : "Your place is saved. We will write when the date is confirmed."}
        </p>
      </div>
    );
  }
  return (
    <form onSubmit={(e) => void submit(e)} noValidate className="grid gap-4">
      <Field label={t("Your name")} error={errors.name?.message}>
        <input
          {...form.register("name")}
          autoComplete="name"
          aria-invalid={!!errors.name}
          className={fieldClass}
        />
      </Field>
      <Field label={t("Email")} error={errors.email?.message}>
        <input
          {...form.register("email")}
          type="email"
          autoComplete="email"
          aria-invalid={!!errors.email}
          className={fieldClass}
        />
      </Field>
      <Field label={t("How many people?")} error={errors.guests?.message}>
        <input
          {...form.register("guests", { valueAsNumber: true })}
          type="number"
          min={1}
          max={20}
          aria-invalid={!!errors.guests}
          className={fieldClass}
        />
      </Field>
      <button type="submit" className={btnClass("primary", "w-full")}>
        {t("Save my place")}
      </button>
    </form>
  );
}
