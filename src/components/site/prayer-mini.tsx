import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { uid, useStore } from "@/lib/store";
import { btnClass, fieldClass } from "./ui";

/** One-box prayer request. It always goes privately to the prayer team. */
export function PrayerMini() {
  const { update, addLight, t } = useStore();
  const [text, setText] = useState("");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    update("prayers", (p) => [
      {
        id: uid(),
        name: "Anonymous",
        category: "Other",
        text: text.trim(),
        at: "Just now",
        prayed: 0,
        status: "private",
        sample: false,
      },
      ...p,
    ]);
    addLight("prayer");
    setText("");
    toast.success("Received. Only the prayer team will read it.");
  };
  return (
    <form onSubmit={submit} className="grid gap-3">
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
