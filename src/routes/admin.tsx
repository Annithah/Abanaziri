import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AdminLogin } from "@/components/admin/login";
import { AdminShell } from "@/components/admin/shell";

const KEY = "abanaziri:admin";

export const Route = createFileRoute("/admin")({
  validateSearch: (s: Record<string, unknown>): { preview?: boolean } =>
    s["preview"] === true ? { preview: true } : {},
  head: () => ({
    meta: [{ title: "Admin · Abanaziri Ministry" }, { name: "robots", content: "noindex" }],
  }),
  component: Admin,
});

function Admin() {
  const { preview } = Route.useSearch();
  const [open, setOpen] = useState<boolean | null>(preview ? true : null);
  useEffect(() => {
    if (!preview) setOpen(localStorage.getItem(KEY) === "1");
  }, [preview]);

  if (open === null)
    return (
      <main
        id="main"
        className="bg-deep text-ivory grid min-h-svh place-content-center justify-items-center gap-5"
      >
        <img
          src="/brand/logos/abanaziri-mark-gold.svg"
          alt=""
          width={200}
          height={300}
          className="h-20 w-auto"
        />
        <p role="status">Opening Abanaziri Admin…</p>
      </main>
    );
  if (!open)
    return (
      <AdminLogin
        onLogin={() => {
          localStorage.setItem(KEY, "1");
          setOpen(true);
        }}
      />
    );
  return (
    <AdminShell
      onLogout={() => {
        localStorage.removeItem(KEY);
        setOpen(false);
      }}
    />
  );
}
