import { Plus, Trash2 } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { btnClass, Photo } from "@/components/site/ui";
import type { PhotoName } from "@/content/images";
import type { Stat } from "@/content/types";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Empty, inputClass, Label, Panel, PreviewButton, Tabs, Toggle } from "./kit";

export interface FieldDef<T> {
  key: keyof T & string;
  label: string;
  type?: "text" | "area" | "lines" | "select" | "photo" | "toggle" | "date" | "stats";
  options?: readonly string[];
  /** A photo field that may be left empty. */
  optional?: boolean;
  /** Shown on the RW tab: the Kinyarwanda version of this text. */
  translate?: boolean;
}

export function StatsEditor({ stats, onChange }: { stats: Stat[]; onChange: (s: Stat[]) => void }) {
  return (
    <fieldset>
      <legend className="mb-1 text-sm font-medium">
        Numbers (leave empty until confirmed, and the site keeps its placeholder)
      </legend>
      <div className="grid gap-2">
        {stats.map((s, i) => {
          const set = (change: Partial<Stat>) =>
            onChange(stats.map((x, j) => (i === j ? { ...x, ...change } : x)));
          return (
            <div key={s.id} className="flex gap-2">
              <input
                type="number"
                min={0}
                aria-label={`Number: ${s.label}`}
                value={s.value ?? ""}
                placeholder={s.placeholder}
                onChange={(e) =>
                  set({ value: e.target.value === "" ? null : Number(e.target.value) })
                }
                className={cn(inputClass, "w-28")}
              />
              <input
                aria-label={`Label ${i + 1}`}
                value={s.label}
                onChange={(e) => set({ label: e.target.value })}
                className={inputClass}
              />
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}

function FieldInput<T>({
  field,
  value,
  onChange,
}: {
  field: FieldDef<T>;
  value: unknown;
  onChange: (value: unknown) => void;
}) {
  const { content } = useStore();
  const text = typeof value === "string" ? value : "";
  switch (field.type) {
    case "toggle":
      return <Toggle label={field.label} checked={value === true} onChange={onChange} />;
    case "stats":
      return <StatsEditor stats={value as Stat[]} onChange={onChange} />;
    case "area":
      return (
        <Label text={field.label}>
          <textarea
            rows={4}
            value={text}
            onChange={(e) => onChange(e.target.value)}
            className={inputClass}
          />
        </Label>
      );
    case "lines":
      return (
        <Label text={`${field.label} (one per line)`}>
          <textarea
            rows={6}
            value={(value as string[]).join("\n")}
            onChange={(e) => onChange(e.target.value.split("\n"))}
            className={inputClass}
          />
        </Label>
      );
    case "select":
      return (
        <Label text={field.label}>
          <select value={text} onChange={(e) => onChange(e.target.value)} className={inputClass}>
            {field.options?.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </Label>
      );
    case "date":
      return (
        <Label text={`${field.label} (empty = to confirm)`}>
          <input
            type="datetime-local"
            value={text}
            onChange={(e) => onChange(e.target.value || null)}
            className={inputClass}
          />
        </Label>
      );
    case "photo":
      return (
        <div className="flex items-end gap-4">
          <Photo
            name={value as PhotoName}
            decorative
            className="size-20 shrink-0 rounded-2xl"
            sizes="80px"
          />
          <div className="min-w-0 flex-1">
            <Label text={field.label}>
              <select
                value={text}
                onChange={(e) => onChange(e.target.value)}
                className={inputClass}
              >
                {field.optional && <option value="">No photo</option>}
                {Object.values(content.media)
                  .filter((m) => m.kind === "image")
                  .map((m) => (
                    <option key={m.slug} value={m.slug}>
                      {m.alt || m.slug}
                    </option>
                  ))}
              </select>
            </Label>
          </div>
        </div>
      );
    default:
      return (
        <Label text={field.label}>
          <input value={text} onChange={(e) => onChange(e.target.value)} className={inputClass} />
        </Label>
      );
  }
}

interface RecordEditorProps<T> {
  items: T[];
  onChange: (items: T[]) => void;
  idOf: (item: T) => string;
  titleOf: (item: T) => string;
  noteOf?: (item: T) => string;
  fields: FieldDef<T>[];
  blank?: () => T;
  preview: string | ((item: T) => string);
  /** Returns what is wrong with a record, or nothing when it can be saved. */
  problem?: (item: T) => string | false;
  extra?: (item: T) => ReactNode;
}

/** A list on the left and one form on the right, shared by every kind of content. */
export function RecordEditor<T extends object>({
  items,
  onChange,
  idOf,
  titleOf,
  noteOf,
  fields,
  blank,
  preview,
  problem,
  extra,
}: RecordEditorProps<T>) {
  const { content, update } = useStore();
  const [openId, setOpenId] = useState("");
  const [tab, setTab] = useState<"en" | "rw">("en");
  const current = items.find((i) => idOf(i) === openId) ?? items[0];
  const [draft, setDraft] = useState(current);
  const [rw, setRw] = useState<Record<string, string>>({});
  const currentId = current ? idOf(current) : "";

  // Load the chosen record into the form. Edits stay in the form until they are saved.
  useEffect(() => {
    setDraft(current);
    setRw({});
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when another record is opened
  }, [currentId]);

  const save = () => {
    if (!draft) return;
    const wrong = problem?.(draft);
    if (wrong) {
      toast.error(wrong);
      return;
    }
    onChange(items.map((i) => (idOf(i) === currentId ? draft : i)));
    update("translations", (t) => ({ ...t, ...rw }));
    toast.success("Saved. It is live on the site.");
  };
  const add = () => {
    if (!blank) return;
    const item = blank();
    onChange([item, ...items]);
    setOpenId(idOf(item));
  };
  const remove = () => {
    onChange(items.filter((i) => idOf(i) !== currentId));
    setOpenId("");
    toast("Removed.");
  };
  const value = (item: T, key: keyof T) => item[key] as unknown;

  return (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[18rem_minmax(0,1fr)]">
      <Panel className="p-3 md:p-3">
        {blank && (
          <button type="button" onClick={add} className={btnClass("deep", "mb-2 w-full")}>
            <Plus className="size-4.5" aria-hidden /> Add new
          </button>
        )}
        <ul className="flex gap-1 max-lg:overflow-x-auto lg:flex-col">
          {items.map((item) => {
            const id = idOf(item);
            return (
              <li key={id} className="shrink-0">
                <button
                  type="button"
                  onClick={() => setOpenId(id)}
                  aria-current={id === currentId ? "true" : undefined}
                  className={cn(
                    "min-h-12 w-full rounded-xl px-3.5 py-2 text-left",
                    id === currentId ? "bg-band" : "hover:bg-muted",
                  )}
                >
                  <span className="block leading-5 font-medium">{titleOf(item)}</span>
                  {noteOf && (
                    <span className="text-muted-foreground block text-sm">{noteOf(item)}</span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </Panel>

      {draft && current ? (
        <div className="grid grid-cols-1 gap-4">
          <Panel>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              {fields.some((f) => f.translate) ? (
                <Tabs
                  label="Language"
                  tabs={[
                    { key: "en", label: "EN" },
                    { key: "rw", label: "RW" },
                  ]}
                  value={tab}
                  onChange={setTab}
                />
              ) : (
                <span />
              )}
              <PreviewButton path={typeof preview === "string" ? preview : preview(current)} />
            </div>
            <div className="grid gap-4">
              {tab === "en"
                ? fields.map((f) => (
                    <FieldInput
                      key={f.key}
                      field={f}
                      value={value(draft, f.key)}
                      onChange={(v) => setDraft({ ...draft, [f.key]: v })}
                    />
                  ))
                : fields
                    .filter((f) => f.translate)
                    .map((f) => {
                      const en = String(value(draft, f.key));
                      return (
                        <Label key={f.key} text={`${f.label}: “${en}”`}>
                          <input
                            lang="rw"
                            value={rw[en] ?? content.translations[en] ?? ""}
                            placeholder="[RW TO TRANSLATE]"
                            onChange={(e) => setRw({ ...rw, [en]: e.target.value })}
                            className={inputClass}
                          />
                        </Label>
                      );
                    })}
            </div>
            <div className="mt-6 flex items-center justify-between gap-3">
              <button type="button" onClick={save} className={btnClass("primary")}>
                Save changes
              </button>
              {blank && (
                <button
                  type="button"
                  onClick={remove}
                  className="text-destructive inline-flex min-h-11 items-center gap-2 px-2 font-medium"
                >
                  <Trash2 className="size-4.5" aria-hidden /> Remove
                </button>
              )}
            </div>
          </Panel>
          {extra?.(current)}
        </div>
      ) : (
        <Panel>
          <Empty>Nothing here yet.</Empty>
        </Panel>
      )}
    </div>
  );
}
