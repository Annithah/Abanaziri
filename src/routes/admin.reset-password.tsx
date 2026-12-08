import { createFileRoute } from "@tanstack/react-router";
import { ResetPasswordPage } from "@/components/admin/login";

export const Route = createFileRoute("/admin/reset-password")({
  validateSearch: (s: Record<string, unknown>): { token?: string; error?: string } => ({
    ...(typeof s["token"] === "string" ? { token: s["token"] } : {}),
    ...(typeof s["error"] === "string" ? { error: s["error"] } : {}),
  }),
  component: Reset,
});

function Reset() {
  const { token, error } = Route.useSearch();
  return <ResetPasswordPage token={token ?? ""} failed={Boolean(error) || !token} />;
}
