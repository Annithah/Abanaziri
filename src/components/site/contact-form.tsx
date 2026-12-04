import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Mark } from "@/components/patterns/mark";
import { uid, useStore } from "@/lib/store";
import { btnClass, Field, fieldClass } from "./ui";

const topics = [
  "Visit a service",
  "Request prayer",
  "Become a member",
  "Volunteer",
  "Partner with us",
  "Media & invitations",
  "Something else",
];

const schema = z.object({
  first: z.string().trim().min(1, "Please enter your first name"),
  last: z.string().trim().min(1, "Please enter your last name"),
  email: z.string().email("Please enter a valid email"),
  subject: z.string().trim().min(2, "Please add a subject"),
  topic: z.string(),
  message: z.string().trim().min(10, "Please write a little more"),
});
type Values = z.infer<typeof schema>;

export function ContactForm({ topic }: { topic: string | undefined }) {
  const { update, addLight, t } = useStore();
  const [done, setDone] = useState(false);
  const options = topic && !topics.includes(topic) ? [topic, ...topics] : topics;
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      first: "",
      last: "",
      email: "",
      subject: topic ?? "",
      topic: topic ?? topics[0] ?? "",
      message: "",
    },
  });
  const { errors } = form.formState;

  const submit = form.handleSubmit((v) => {
    const name = `${v.first} ${v.last}`;
    update("messages", (m) => [
      {
        id: uid(),
        name,
        email: v.email,
        topic: v.topic,
        subject: v.subject,
        text: v.message,
        at: "Just now",
        status: "New",
      },
      ...m,
    ]);
    if (v.topic === "Become a member") {
      update("applications", (a) => [{ id: uid(), name, stage: "New", daysWaiting: 0 }, ...a]);
      addLight("member");
    }
    setDone(true);
  });

  if (done) {
    return (
      <div role="status" className="animate-rise grid justify-items-center py-12 text-center">
        <Mark className="text-link h-28" />
        <h3 className="display-2 mt-6">{t("Thank you")}</h3>
        <p className="text-muted-foreground mt-2">Your message has arrived. We will reply soon.</p>
      </div>
    );
  }

  const text = (name: "first" | "last" | "email" | "subject", label: string, auto: string) => (
    <Field label={t(label)} error={errors[name]?.message}>
      <input
        {...form.register(name)}
        type={name === "email" ? "email" : "text"}
        autoComplete={auto}
        aria-invalid={!!errors[name]}
        className={fieldClass}
      />
    </Field>
  );

  return (
    <form onSubmit={(e) => void submit(e)} noValidate className="grid gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        {text("first", "First name", "given-name")}
        {text("last", "Last name", "family-name")}
        {text("email", "Email", "email")}
        {text("subject", "Subject", "off")}
      </div>
      <Field label={t("I'd like to…")}>
        <select {...form.register("topic")} className={fieldClass}>
          {options.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      </Field>
      <Field label={t("Message")} error={errors.message?.message}>
        <textarea
          {...form.register("message")}
          rows={4}
          aria-invalid={!!errors.message}
          className={fieldClass}
        />
      </Field>
      <button
        type="submit"
        className={btnClass("deep", "w-full text-[.9375rem] tracking-wider uppercase")}
      >
        {t("Send message")}
      </button>
    </form>
  );
}
