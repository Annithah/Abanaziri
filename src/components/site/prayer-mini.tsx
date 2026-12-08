import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import { prayerFn } from "@/server-fns/public";
import { btnClass, fieldClass, Honeypot } from "./ui";

/** One-box prayer request. It always goes privately to the prayer team. */
export function PrayerMini() {
  const { t } = useStore();
  const [text, setText] = useState("");
  const [honey, setHoney] = useState("");
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (text.trim().length < 5) {
      toast.error("Write a few words first.");
      return;
    }
    try {
      await prayerFn({
        data: {
          text: text.trim(),
          anonymous: true,
          keepPrivate: true,
          category: "Other",
          website: honey,
        },
      });
      setText("");
      toast.success("Received. Only the prayer team will read it.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Your request could not be sent.");
    }
  };
  return (
    <form onSubmit={(e) => void submit(e)} className="relative grid gap-3">
      <Honeypot value={honey} onChange={setHoney} />
      <label>
        <span className="mb-1.5 block font-medium">How can we pray for you?</span>
        <textarea
          required
          rows={3}
          value={text}
          onChange={(e) => setText(e.target.value)}
          className={fieldClass}
        />
      </label>
      <button type="submit" className={btnClass("primary", "justify-self-start")}>
        {t("Send privately")}
      </button>
    </form>
  );
}
