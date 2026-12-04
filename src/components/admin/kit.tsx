import * as Dialog from "@radix-ui/react-dialog";
import { Eye, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Screen } from "@/components/site/devices";
import { Chip } from "@/components/site/ui";
import { cn } from "@/lib/utils";

export const inputClass =
  "w-full rounded-xl border border-input bg-card px-3.5 py-2.5 text-[.9375rem] placeholder:text-muted-foreground";

/** Table rows on wide screens, separate cards on phones. */
export const rowList = "max-sm:grid max-sm:gap-3";
export const rowCard =
  "border-border border-t max-sm:rounded-2xl max-sm:border max-sm:bg-background max-sm:px-4 max-sm:py-3";

export function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <section className={cn("bg-card rounded-[1.25rem] p-5 md:p-6", className)}>{children}</section>
  );
}

export function Label({ text, children }: { text: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium">{text}</span>
      {children}
    </label>
  );
}

export function Toggle({
  label,
  checked,
  onChange,
  hideLabel = false,
}: {
  label: string;
  checked: boolean;
  onChange: (on: boolean) => void;
  hideLabel?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className="inline-flex min-h-11 items-center gap-3 text-left text-[.9375rem]"
    >
      <span
        className={cn(
          "relative h-6 w-11 shrink-0 rounded-full transition-colors",
          checked ? "bg-primary" : "bg-muted-foreground/45",
        )}
      >
        <span
          className={cn(
            "bg-card absolute top-0.5 left-0.5 size-5 rounded-full transition-transform",
            checked && "translate-x-5",
          )}
        />
      </span>
      {!hideLabel && label}
    </button>
  );
}

export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
  label,
}: {
  tabs: { key: T; label: string }[];
  value: T;
  onChange: (key: T) => void;
  label: string;
}) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label={label}>
      {tabs.map((t) => (
        <Chip key={t.key} active={value === t.key} onClick={() => onChange(t.key)}>
          {t.label}
        </Chip>
      ))}
    </div>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="text-muted-foreground py-10 text-center">{children}</p>;
}

const devices = [
  { key: "phone", label: "Phone", width: 390, height: 844, box: "max-w-[19rem]" },
  { key: "ipad", label: "iPad", width: 834, height: 1194, box: "max-w-[30rem]" },
  { key: "pc", label: "PC", width: 1440, height: 900, box: "max-w-[66rem]" },
  { key: "tv", label: "Big screen", width: 2560, height: 1440, box: "max-w-[66rem]" },
] as const;

/** Opens the real page at the chosen device size, so an editor sees the change before sharing it. */
export function PreviewButton({ path }: { path: string }) {
  const [key, setKey] = useState<(typeof devices)[number]["key"]>("phone");
  const device = devices.find((d) => d.key === key) ?? devices[0];
  return (
    <Dialog.Root>
      <Dialog.Trigger className="border-foreground/30 hover:border-foreground inline-flex min-h-11 items-center gap-2 rounded-full border px-4.5 font-medium">
        <Eye className="size-4.5" aria-hidden /> Preview
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="bg-deep/80 fixed inset-0 z-[60]" />
        <Dialog.Content
          aria-describedby={undefined}
          className="bg-background fixed inset-3 z-[61] flex flex-col overflow-y-auto rounded-[1.75rem] p-4 md:inset-8 md:p-6"
        >
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <Dialog.Title className="display-3">Live preview</Dialog.Title>
            <Tabs
              label="Device"
              tabs={devices.map((d) => ({ key: d.key, label: d.label }))}
              value={key}
              onChange={setKey}
            />
            <Dialog.Close
              aria-label="Close preview"
              className="hover:bg-muted grid size-11 place-items-center rounded-full"
            >
              <X aria-hidden />
            </Dialog.Close>
          </div>
          <div className={cn("mx-auto w-full rounded-2xl border-8 border-[#14181a]", device.box)}>
            <Screen
              key={key}
              path={path}
              width={device.width}
              height={device.height}
              label={device.label}
            />
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function downloadCsv(name: string, rows: (string | number)[][]) {
  // A leading =, +, - or @ would run as a formula when the file is opened in a spreadsheet.
  const cell = (v: string | number) => {
    const s = String(v);
    const safe = typeof v === "string" && /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
    return `"${safe.replace(/"/g, '""')}"`;
  };
  const url = URL.createObjectURL(
    new Blob([rows.map((r) => r.map(cell).join(",")).join("\n")], { type: "text/csv" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = `${name}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

/** Shrinks a picture before it is stored in the browser. */
export async function shrinkImage(file: File, max: number): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.76);
}
