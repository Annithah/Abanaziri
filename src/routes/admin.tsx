import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Outlet, useRouterState } from "@tanstack/react-router";
import { AdminLogin } from "@/components/admin/login";
import { AdminShell } from "@/components/admin/shell";
import { signOut } from "@/lib/auth-client";
import { sessionFn } from "@/server-fns/admin";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [{ title: "Admin · Abanaziri Ministry" }, { name: "robots", content: "noindex" }],
  }),
  component: Admin,
});

function Admin() {
  const queryClient = useQueryClient();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const session = useQuery({
    queryKey: ["session"],
    queryFn: () => sessionFn(),
    staleTime: 60_000,
  });
  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ["session"] });
    await queryClient.invalidateQueries({ queryKey: ["content"] });
  };

  // The password page is opened from an email, before anyone is signed in.
  if (path === "/admin/reset-password") return <Outlet />;

  if (session.isPending)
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
  if (!session.data) return <AdminLogin onLogin={() => void refresh()} />;
  return (
    <AdminShell
      viewer={session.data}
      onLogout={() => {
        void signOut().finally(() => {
          queryClient.clear();
          void refresh();
        });
      }}
    />
  );
}
